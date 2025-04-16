const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const WisdomCategoryConfig = require("../../../models/configPages/wisdom/wisdomCategory");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

exports.createOrUpdateWisdomCategoryConfig = catchAsyncErrors(
  async (req, res, next) => {
    let {
      metaTitle,
      metaDescription,
      metaKeyword,
      customCode_Header,
      web,
      app,
    } = req.body;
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

    let seoImgURL;
    if (req.files) {
      const { seo_image } = req.files;
      if (seo_image) seoImgURL = seo_image[0]?.key;
    }

    

    const cleanedAppImage = {
      app_banner_image: cleanS3Path(app?.app_images?.app_banner_image),
    };

    const wisdomCategoryConfig = await WisdomCategoryConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          customCode_Header,
          seo_image: seoImgURL,
          web: {
            web_images: cleanedWebImages,
            advertisement_link: web?.advertisement_link,
            advertisement_status: web?.advertisement_status,
            desk: {
              title: web?.desk?.title,
              description: web?.desk?.description,
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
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
      message: "Wisdom Category Configuration Updated Successfully",
      data: wisdomCategoryConfig,
    });
  }
);

exports.getWisdomCategoryConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const wisdomCategory = await WisdomCategoryConfig.findOne({});
  if (!wisdomCategory) {
    return next(
      new ErrorHandler("NO Wisdom Page Config is Found or Fetched", 404)
    );
  }

  

  if (wisdomCategory.web.web_images) {
    if (wisdomCategory.web.web_images.desk_banner_image) {
      wisdomCategory.web.web_images.desk_banner_image = await getFullS3Url(
        wisdomCategory.web.web_images.desk_banner_image
      );
    }
    if (wisdomCategory.web.web_images.mob_banner_image) {
      wisdomCategory.web.web_images.mob_banner_image = await getFullS3Url(
        wisdomCategory.web.web_images.mob_banner_image
      );
    }
    if (wisdomCategory.web.web_images.advertisement_image) {
      wisdomCategory.web.web_images.advertisement_image = await getFullS3Url(
        wisdomCategory.web.web_images.advertisement_image
      );
    }
  }

  if (wisdomCategory.app.app_images.app_banner_image) {
    wisdomCategory.app.app_images.app_banner_image = await getFullS3Url(
      wisdomCategory.app.app_images.app_banner_image
    );
  }

  if (wisdomCategory.seo_image) {
    wisdomCategory.seo_image = await getFullS3Url(wisdomCategory.seo_image);
  }


  res.status(200).json({
    success: true,
    message: "Wisdom Config Category Data is Fetched Successfully",
    wisdomCategoryData: wisdomCategory,
  });
});

exports.getWisdomCategoryConfigForUser = catchAsyncErrors(
  async (req, res, next) => {
    const type = req.query.type || "web";
    const url = process.env.SERVER_URL;
    const selectedLanguage = req.query.selectedLanguage || "en";

    const wisdomCategory = await WisdomCategoryConfig.findOne({});
    if (!wisdomCategory) {
      return next(
        new ErrorHandler("NO Wisdom Page Config is Found or Fetched", 404)
      );
    }

    const deskBannerImage = wisdomCategory.web.web_images?.desk_banner_image
      ? await getFullS3Url(wisdomCategory.web.web_images.desk_banner_image)
      : null;

    const mobBannerImage = wisdomCategory.web.web_images?.mob_banner_image
      ? await getFullS3Url(wisdomCategory.web.web_images.mob_banner_image)
      : null;

    const seoImage = wisdomCategory.seo_image
      ? await getFullS3Url(wisdomCategory.seo_image)
      : null;

    let advertisement_image = "";
    let advertisement_link = "";

    if (wisdomCategory.web.advertisement_status) {
      advertisement_image = wisdomCategory.web.web_images?.advertisement_image
        ? await getFullS3Url(
            wisdomCategory.web?.web_images?.advertisement_image
          )
        : null;

      advertisement_link = wisdomCategory.web?.advertisement_link || "";
    }

    const appBannerImage = wisdomCategory.app.app_images?.app_banner_image
      ? await getFullS3Url(wisdomCategory.app.app_images.app_banner_image)
      : null;

    // Format the response based on type
    let formattedData = {};

    if (type === "web") {
      formattedData = {
        meta: {
          title: wisdomCategory.metaTitle,
          description: wisdomCategory.metaDescription,
          keyword: wisdomCategory.metaKeyword,
        },
        web: {
          desk: {
            title: wisdomCategory.web.desk.title?.[selectedLanguage],
            description:
              wisdomCategory.web.desk.description?.[selectedLanguage],
          },
          mob: {
            title: wisdomCategory.web.mob.title?.[selectedLanguage],
            description: wisdomCategory.web.mob.description?.[selectedLanguage],
          },
          images: {
            deskBannerImage,
            mobBannerImage,
            ...(advertisement_image && { advertisement_image }),
          },
          ...(advertisement_link && { links: advertisement_link }),
        },
      };
    } else if (type === "app") {
      formattedData = {
        meta: {
          title: wisdomCategory.metaTitle,
          description: wisdomCategory.metaDescription,
          keyword: wisdomCategory.metaKeyword,
        },
        app: {
          title: wisdomCategory.app.title?.[selectedLanguage],
          description: wisdomCategory.app.description?.[selectedLanguage],
          images: {
            appBannerImage,
          },
        },
      };
    }

    res.status(200).json({
      success: true,
      message: "Wisdom Config Page Data is Fetched Successfully",
      data: formattedData,
    });
  }
);
