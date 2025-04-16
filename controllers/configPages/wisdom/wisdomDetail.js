const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const WisdomDetailsConfig = require("../../../models/configPages/wisdom/wisdomDetail");
const { cleanS3Path} = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");


exports.createOrUpdateWisdomDetailsConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, customCode_Header, web, app } = req.body;

    console.log("body", req.body);

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const cleanedWebImages = {
      desk_banner_image: cleanS3Path(web?.web_images?.desk_banner_image),
      mob_banner_image: cleanS3Path(web?.web_images?.mob_banner_image),
    };

    const cleanedAppImage = {
      app_banner_image: cleanS3Path(app?.app_images?.app_banner_image),
    };

    let seoImgURL;
    if (req.files) {
      const { seo_image } = req.files;
      if (seo_image) seoImgURL = seo_image[0]?.key;
    }

    const wisdomDetailsConfig = await WisdomDetailsConfig.findOneAndUpdate(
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

    console.log("wisdomdata",wisdomDetailsConfig);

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
      wisdomDetails.web.web_images.desk_banner_image = await getFullS3Url(wisdomDetails.web.web_images.desk_banner_image);
    }
    if (wisdomDetails.web.web_images.mob_banner_image) {
      wisdomDetails.web.web_images.mob_banner_image = await getFullS3Url(wisdomDetails.web.web_images.mob_banner_image);
    }
  }

  if (wisdomDetails.app.app_images.app_banner_image) {
    wisdomDetails.app.app_images.app_banner_image = await getFullS3Url(wisdomDetails.app.app_images.app_banner_image);
  }

  if (wisdomDetails.seo_image) {
      wisdomDetails.seo_image = await getFullS3Url(wisdomDetails.seo_image);
    }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Details Data is Fetched Successfully",
    wisdomDetailsData: wisdomDetails,
  });
});
