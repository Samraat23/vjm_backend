const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const PressReleaseConfig = require("@models/configPages/news/pressRelease");
const { cleanS3Path } = require("@utils/configUtils/cleanPathURL");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

exports.createOrUpdatePressReleaseConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, customCode, web, app } =
      req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const cleanedWebImages = {
      deskBannerImage: cleanS3Path(web?.webImages?.deskBannerImage),
      mobBannerImage: cleanS3Path(web?.webImages?.mobBannerImage),
      advertisementImage: cleanS3Path(web?.webImages?.advertisementImage),
    };

    const cleanedAppImage = {
      appBannerImage: cleanS3Path(app?.appImages?.appBannerImage),
      appThumbnailImage: cleanS3Path(app?.appImages?.appThumbnailImage),
    };

    let seoImgURL;
    if (req.files) {
      const { seoImage } = req.files;
      if (seoImage) seoImgURL = seoImage[0]?.key;
    }

    const pressReleaseConfig = await PressReleaseConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          customCode,
          seoImage: seoImgURL,
          web: {
            webImages: cleanedWebImages,
            advertisementLink: web?.advertisementLink,
            advertisementStatus: web?.advertisementStatus,
            desk: {
              title: web?.desk?.title,
              description: web?.desk?.description,
              fullDescription: web?.desk?.fullDescription,
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
              fullDescription: web?.mob?.fullDescription,
            },
          },
          app: {
            appImages: cleanedAppImage,
            title: app?.title,
            description: app?.description,
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "News Press Release Configuration Updated Successfully",
      data: pressReleaseConfig,
    });
  }
);

exports.getPressReleaseConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  // language : 'en' or 'hi'
  const pressRelease = await PressReleaseConfig.findOne({});
  if (!pressRelease) {
    return res.status(200).json({
      success: true,
      message: "No Press Release Config Found",
      data: {},
    });
  }

  if (pressRelease.web.webImages) {
    if (pressRelease.web.webImages.deskBannerImage) {
      pressRelease.web.webImages.deskBannerImage = await getFullS3Url(
        pressRelease.web.webImages.deskBannerImage
      );
    }
    if (pressRelease.web.webImages.mobBannerImage) {
      pressRelease.web.webImages.mobBannerImage = await getFullS3Url(
        pressRelease.web.webImages.mobBannerImage
      );
    }
    if (pressRelease.web.webImages.advertisementImage) {
      pressRelease.web.webImages.advertisementImage = await getFullS3Url(
        pressRelease.web.webImages.advertisementImage
      );
    }
  }

  if (pressRelease.app.appImages.appBannerImage) {
    pressRelease.app.appImages.appBannerImage = await getFullS3Url(
      pressRelease.app.appImages.appBannerImage
    );
  }
  if (pressRelease.app.appImages.appThumbnailImage) {
    pressRelease.app.appImages.appThumbnailImage = await getFullS3Url(
      pressRelease.app.appImages.appThumbnailImage
    );
  }

  if (pressRelease.seoImage) {
    pressRelease.seoImage = await getFullS3Url(pressRelease.seoImage);
  }

  res.status(200).json({
    success: true,
    message: "News Press Release Data is Fetched Successfully",
    data: pressRelease,
  });
});

// For User End
exports.getPressReleaseConfigForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";
    const pressRelease = await PressReleaseConfig.findOne({});

    if (!pressRelease) {
      return next(
        new ErrorHandler(
          "NO News Press Release Config is Found or Fetched",
          404
        )
      );
    }

    // Format image URLs
    const [deskBannerImage, mobBannerImage, appBannerImage, appThumbnailImage] =
      await Promise.all([
        pressRelease.web.webImages?.deskBannerImage
          ? getFullS3Url(pressRelease.web.webImages.deskBannerImage)
          : null,
        pressRelease.web.webImages?.mobBannerImage
          ? getFullS3Url(pressRelease.web.webImages.mobBannerImage)
          : null,
        pressRelease.app.appImages?.appBannerImage
          ? getFullS3Url(pressRelease.app.appImages.appBannerImage)
          : null,
        pressRelease.app.appImages?.appThumbnailImage
          ? getFullS3Url(pressRelease.app.appImages.appThumbnailImage)
          : null,
      ]);

    // Check advertisement status before setting advertisement link and image
    let advertisementImage = "";
    let advertisementLink = "";

    if (pressRelease.web.advertisementStatus) {
      advertisementImage = pressRelease.web.webImages?.advertisementImage
        ? await getFullS3Url(pressRelease.web.webImages.advertisementImage)
        : null;
      advertisementLink = pressRelease.web?.advertisementLink || "";
    }

    const seoImage = pressRelease.seoImage
      ? await getFullS3Url(pressRelease.seoImage)
      : null;

    // Return simplified data structure with both desk and mob in web
    const formattedData = {
      metaTitle: pressRelease.metaTitle,
      metaDescription: pressRelease.metaDescription,
      metaKeyword: pressRelease.metaKeyword,
      customCode: pressRelease.customCode || "",
      seoImage: seoImage,
      web: {
        desk: {
          title: pressRelease.web.desk.title[language],
          description: pressRelease.web.desk.description[language],
          fullDescription: pressRelease.web.desk.fullDescription[language],
        },
        mob: {
          title: pressRelease.web.mob.title[language],
          description: pressRelease.web.mob.description[language],
          fullDescription: pressRelease.web.mob.fullDescription[language],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          ...(advertisementImage && { advertisementImage }), // Set only if not null
        },
        ...(advertisementLink && { links: advertisementLink }),
      },
      app: {
        title: pressRelease.app?.title?.[language],
        description: pressRelease.app?.description?.[language],
        images: {
          appBannerImage,
          appThumbnailImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message: "News Press Release Config is Fetched Successfully",
      data: formattedData, // Simplified structure returned
    });
  }
);
