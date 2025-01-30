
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

    // Function to clean image paths
    const cleanImagePath = (imagePath) => {
      if (!imagePath || imagePath.trim() == "") return "";
      return imagePath.includes("public") ? imagePath.split("public")[1] : imagePath;
    };

    const cleanedWebImages = {
      desk_banner_image: cleanImagePath(web?.web_images?.desk_banner_image),
      mob_banner_image: cleanImagePath(web?.web_images?.mob_banner_image),
    };

    const cleanedAppImage = {
      app_banner_image: cleanImagePath(app?.app_images?.app_banner_image),
    };

    const wisdomCategoryConfig = await WisdomCategoryConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          web: {
            web_images: cleanedWebImages,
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
