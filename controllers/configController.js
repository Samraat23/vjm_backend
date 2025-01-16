const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const { WisdomPageConfig } = require("../models/configModel");

exports.createOrUpdateWisdomPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }
    let deskBannerImageUrl, mobBannerImageUrl, appBannerImageUrl;

    const { desk_banner_image, mob_banner_image, app_banner_image } =
      req.files || {};

    if (req.files) {
      if (desk_banner_image) {
        deskBannerImageUrl = `/images/${desk_banner_image[0]?.filename}`;
      } else {
        deskBannerImageUrl = req.body.desk_banner_image?.split("public")[1];
      }

      if (mob_banner_image) {
        mobBannerImageUrl = `/images/${mob_banner_image[0]?.filename}`;
      } else {
        mobBannerImageUrl = req.body.mob_banner_image?.split("public")[1];
      }

      if (app_banner_image) {
        appBannerImageUrl = `/images/${app_banner_image[0]?.filename}`;
      } else {
        appBannerImageUrl = req.body.app_banner_image?.split("public")[1];
      }
    }

    const wisdomPageConfig = await WisdomPageConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          desk_banner_image: deskBannerImageUrl,
          mob_banner_image: mobBannerImageUrl,
          app_banner_image: appBannerImageUrl,
          web: {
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
            title: app?.title,
            description: app?.description,
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Wisdom Page Configuration Updated Successfully",
      data: wisdomPageConfig,
    });
  }
);

exports.getWisdomPageConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const wisdomPage = await WisdomPageConfig.findOne({});
  if (!wisdomPage) {
    return next(
      new ErrorHandler("NO Wisdom Page Config is Found or Fetched", 404)
    );
  }

  if (wisdomPage.desk_banner_image) {
    wisdomPage.desk_banner_image = `${url}public${wisdomPage.desk_banner_image}`;
  }
  if (wisdomPage.mob_banner_image) {
    wisdomPage.mob_banner_image = `${url}public${wisdomPage.mob_banner_image}`;
  }
  if (wisdomPage.app_banner_image) {
    wisdomPage.app_banner_image = `${url}public${wisdomPage.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Page Data is Fetched Successfully",
    wisdomPageData: wisdomPage,
  });
});
