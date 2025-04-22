const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const WisdomPrayerConfig = require("@models/configPages/wisdom/wisdomPrayer");
const { cleanS3Path } = require("@utils/configUtils/cleanPathURL");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

const createOrUpdateWisdomPrayerConfig = catchAsyncErrors(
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
      desk_banner_image: cleanS3Path(web?.web_images?.desk_banner_image),
      mob_banner_image: cleanS3Path(web?.web_images?.mob_banner_image),
      advertisement_image: cleanS3Path(web?.web_images?.advertisement_image),
    };

    const cleanedAppImage = {
      app_banner_image: cleanS3Path(app?.app_images?.app_banner_image),
    };

    let seoImgURL;
    if (req.files) {
      const { seoImage } = req.files;
      if (seoImage) seoImgURL = seoImage[0]?.key;
    }

    const wisdomPrayerConfig = await WisdomPrayerConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          customCode,
          seoImage: seoImgURL,
          web: {
            web_images: cleanedWebImages,
            advertisement_link: web?.advertisement_link,
            advertisement_status: web?.advertisement_status,
            desk: {
              title: web?.desk?.title,
              description: web?.desk?.description,
              fulldescription: web?.desk?.fulldescription,
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
              fulldescription: web?.desk?.fulldescription,
            },
          },
          app: {
            app_images: cleanedAppImage,
            title: app?.title,
            description: app?.description,
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Wisdom Prayer Configuration Updated Successfully",
      data: wisdomPrayerConfig,
    });
  }
);

const getWisdomPrayerConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  // selectedLanguage : 'en' or 'hi'
  const wisdomPrayer = await WisdomPrayerConfig.findOne({});
  if (!wisdomPrayer) {
    return next(
      new ErrorHandler("NO Wisdom Prayer Config is Found or Fetched", 404)
    );
  }

  if (wisdomPrayer.web.web_images) {
    if (wisdomPrayer.web.web_images.desk_banner_image) {
      wisdomPrayer.web.web_images.desk_banner_image = await getFullS3Url(
        wisdomPrayer.web.web_images.desk_banner_image
      );
    }
    if (wisdomPrayer.web.web_images.mob_banner_image) {
      wisdomPrayer.web.web_images.mob_banner_image = await getFullS3Url(
        wisdomPrayer.web.web_images.mob_banner_image
      );
    }
    if (wisdomPrayer.web.web_images.advertisement_image) {
      wisdomPrayer.web.web_images.advertisement_image = await getFullS3Url(
        wisdomPrayer.web.web_images.advertisement_image
      );
    }
  }

  if (wisdomPrayer.app.app_images.app_banner_image) {
    wisdomPrayer.app.app_images.app_banner_image = await getFullS3Url(
      wisdomPrayer.app.app_images.app_banner_image
    );
  }

  if (wisdomPrayer.seoImage) {
    wisdomPrayer.seoImage = await getFullS3Url(wisdomPrayer.seoImage);
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Prayer Data is Fetched Successfully",
    wisdomPrayerData: wisdomPrayer,
  });
});

// For User End
const getWisdomPrayerConfigForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const wisdomPrayer = await WisdomPrayerConfig.findOne({});
    if (!wisdomPrayer) {
      return next(
        new ErrorHandler("NO Wisdom Prayer Config is Found or Fetched", 404)
      );
    }

    // Format image URLs
    const deskBannerImage = wisdomPrayer.web.web_images?.desk_banner_image
      ? await getFullS3Url(wisdomPrayer.web.web_images.desk_banner_image)
      : null;
    const mobBannerImage = wisdomPrayer.web.web_images?.mob_banner_image
      ? await getFullS3Url(wisdomPrayer.web.web_images.mob_banner_image)
      : null;

    const seoImage = wisdomPrayer.seoImage
      ? await getFullS3Url(wisdomPrayer.seoImage)
      : null;

    let advertisement_image = "";
    let advertisement_link = "";

    if (wisdomPrayer.web.advertisement_status) {
      advertisement_image = wisdomPrayer.web.web_images?.advertisement_image
        ? await getFullS3Url(wisdomPrayer.web?.web_images?.advertisement_image)
        : null;

      advertisement_link = wisdomPrayer.web?.advertisement_link || "";
    }

    const appBannerImage = wisdomPrayer.app.app_images?.app_banner_image
      ? await getFullS3Url(wisdomPrayer.app.app_images.app_banner_image)
      : null;

    // Return simplified data structure with both desk and mob in web
    const formattedData = {
      meta: {
        metatitle: wisdomPrayer.metaTitle,
        metadescription: wisdomPrayer.metaDescription,
        metakeyword: wisdomPrayer.metaKeyword,
        customCode: wisdomPrayer.customCode,
        seoImage: seoImage,
      },
      web: {
        desk: {
          title: wisdomPrayer.web.desk.title[selectedLanguage],
          description: wisdomPrayer.web.desk.description[selectedLanguage],
          fulldescription:
            wisdomPrayer.web.desk.fulldescription[selectedLanguage],
        },
        mob: {
          title: wisdomPrayer.web.mob.title[selectedLanguage],
          description: wisdomPrayer.web.mob.description[selectedLanguage],
          fulldescription:
            wisdomPrayer.web.mob.fulldescription[selectedLanguage],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          ...(advertisement_image && { advertisement_image }),
        },
        ...(advertisement_link && { links: advertisement_link }),
      },
      app: {
        title: wisdomPrayer?.app?.title?.[selectedLanguage],
        description: wisdomPrayer?.app?.description?.[selectedLanguage],
        images: {
          appBannerImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message: "Wisdom Config Prayer Data is Fetched Successfully",
      data: formattedData, // Simplified structure returned
    });
  }
);

module.exports = {
  createOrUpdateWisdomPrayerConfig,
  getWisdomPrayerConfig,
  getWisdomPrayerConfigForUser,
};
