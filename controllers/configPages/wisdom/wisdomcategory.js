
const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const WisdomCategoryConfig = require("../../../models/configPages/wisdom/wisdomcategory");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createOrUpdateWisdomCategoryConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const wisdomCategoryConfig = await WisdomCategoryConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          web: {
            web_images: {
              desk_banner_image: web?.web_images?.desk_banner_image,
              mob_banner_image: web?.web_images?.mob_banner_image,
            },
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
            app_image: {
              app_banner_image: app?.app_image?.app_banner_image,
            },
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
      wisdomCategory.web.web_images.desk_banner_image = `${url}public${wisdomCategory.web.web_images.desk_banner_image}`;
    }
    if (wisdomCategory.web.web_images.mob_banner_image) {
      wisdomCategory.web.web_images.mob_banner_image = `${url}public${wisdomCategory.web.web_images.mob_banner_image}`;
    }
  }

  if (wisdomCategory.app.app_images.app_banner_image) {
    wisdomCategory.app.app_images.app_banner_image = `${url}public${wisdomCategory.app.app_images.app_banner_image}`;
  }

  

  res.status(200).json({
    success: true,
    message: "Wisdom Config Category Data is Fetched Successfully",
    wisdomCategoryData: wisdomCategory,
  });
});
