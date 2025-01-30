const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const WisdomDetailsConfig = require("../../../models/configPages/wisdom/wisdomdetail");
const ErrorHandler = require("../../../utils/errorHandler");


exports.createOrUpdateWisdomDetailsConfig = catchAsyncErrors(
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

    const wisdomDetailsConfig = await WisdomDetailsConfig.findOneAndUpdate(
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
      message: "Wisdom Details Configuration Updated Successfully",
      data: wisdomDetailsConfig,
    });
  }
);

exports.getWisdomDetailsConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const wisdomDetails = await WisdomDetailsConfig.findOne({});
  if (!wisdomDetails) {
    return next(
      new ErrorHandler("NO Wisdom Details Config is Found or Fetched", 404)
    );
  }

  if (wisdomDetails.web.web_images) {
    if (wisdomDetails.web.web_images.desk_banner_image) {
      wisdomDetails.web.web_images.desk_banner_image = `${url}public${wisdomDetails.web.web_images.desk_banner_image}`;
    }
    if (wisdomDetails.web.web_images.mob_banner_image) {
      wisdomDetails.web.web_images.mob_banner_image = `${url}public${wisdomDetails.web.web_images.mob_banner_image}`;
    }
  }

  if (wisdomDetails.app.app_images.app_banner_image) {
    wisdomDetails.app.app_images.app_banner_image = `${url}public${wisdomDetails.app.app_images.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Details Data is Fetched Successfully",
    wisdomDetailsData: wisdomDetails,
  });
});
