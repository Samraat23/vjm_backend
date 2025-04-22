const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const FeaturedStoriesConfig = require("@models/configPages/news/featuredStories");
const { cleanS3Path } = require("@utils/configUtils/cleanPathURL");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

exports.createOrUpdateFeaturedStoriesConfig = catchAsyncErrors(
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

    const featuredStoriesConfig = await FeaturedStoriesConfig.findOneAndUpdate(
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
      message: "News Featured Stories Configuration Updated Successfully",
      data: featuredStoriesConfig,
    });
  }
);

exports.getFeaturedStoriesConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const featuredStories = await FeaturedStoriesConfig.findOne({});

  if (!featuredStories) {
    return res.status(200).json({
      success: true,
      message: "No Featured Stories Config Found",
      data: {},
    });
  }
  if (featuredStories.web.webImages) {
    if (featuredStories.web.webImages.deskBannerImage) {
      featuredStories.web.webImages.deskBannerImage = await getFullS3Url(
        featuredStories.web.webImages.deskBannerImage
      );
    }
    if (featuredStories.web.webImages.mobBannerImage) {
      featuredStories.web.webImages.mobBannerImage = await getFullS3Url(
        featuredStories.web.webImages.mobBannerImage
      );
    }
    if (featuredStories.web.webImages.advertisementImage) {
      featuredStories.web.webImages.advertisementImage = await getFullS3Url(
        featuredStories.web.webImages.advertisementImage
      );
    }
  }

  if (featuredStories.app.appImages.appBannerImage) {
    featuredStories.app.appImages.appBannerImage = await getFullS3Url(
      featuredStories.app.appImages.appBannerImage
    );
  }
  if (featuredStories.app.appImages.appThumbnailImage) {
    featuredStories.app.appImages.appThumbnailImage = await getFullS3Url(
      featuredStories.app.appImages.appThumbnailImage
    );
  }

  if (featuredStories.seoImage) {
    featuredStories.seoImage = await getFullS3Url(featuredStories.seoImage);
  }

  res.status(200).json({
    success: true,
    message: "News Featured Stories Data is Fetched Successfully",
    data: featuredStories || {},
  });
});

// For User End
exports.getFeaturedStoriesConfigForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";
    const featuredStories = await FeaturedStoriesConfig.findOne({});

    if (!featuredStories) {
      return next(
        new ErrorHandler(
          "NO News Featured Stories Config is Found or Fetched",
          404
        )
      );
    }

    // Format image URLs
    const [deskBannerImage, mobBannerImage, appBannerImage, appThumbnailImage] =
      await Promise.all([
        featuredStories.web.webImages?.deskBannerImage
          ? getFullS3Url(featuredStories.web.webImages.deskBannerImage)
          : null,
        featuredStories.web.webImages?.mobBannerImage
          ? getFullS3Url(featuredStories.web.webImages.mobBannerImage)
          : null,
        featuredStories.app.appImages?.appBannerImage
          ? getFullS3Url(featuredStories.app.appImages.appBannerImage)
          : null,
        featuredStories.app.appImages?.appThumbnailImage
          ? getFullS3Url(featuredStories.app.appImages.appThumbnailImage)
          : null,
      ]);

    // Check advertisement status before setting advertisement link and image
    let advertisementImage = "";
    let advertisementLink = "";

    if (featuredStories.web.advertisementStatus) {
      advertisementImage = featuredStories.web.webImages?.advertisementImage
        ? await getFullS3Url(featuredStories.web.webImages.advertisementImage)
        : null;
      advertisementLink = featuredStories.web?.advertisementLink || "";
    }
    const seoImage = featuredStories.seoImage
      ? await getFullS3Url(featuredStories.seoImage)
      : null;

    // Return simplified data structure with both desk and mob in web
    const formattedData = {
      metaTitle: featuredStories.metaTitle,
      metaDescription: featuredStories.metaDescription,
      metaKeyword: featuredStories.metaKeyword,
      customCode: featuredStories.customCode || "",
      seoImage: seoImage,
      web: {
        desk: {
          title: featuredStories.web.desk.title[language],
          description: featuredStories.web.desk.description[language],
          fullDescription: featuredStories.web.desk.fullDescription[language],
        },
        mob: {
          title: featuredStories.web.mob.title[language],
          description: featuredStories.web.mob.description[language],
          fullDescription: featuredStories.web.mob.fullDescription[language],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          ...(advertisementImage && { advertisementImage }),
        },
        ...(advertisementLink && { links: advertisementLink }),
      },
      app: {
        title: featuredStories.app?.title?.[language],
        description: featuredStories.app?.description?.[language],
        images: {
          appBannerImage,
          appThumbnailImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message: "News Featured Stories Config is Fetched Successfully",
      data: formattedData, // Simplified structure returned
    });
  }
);
