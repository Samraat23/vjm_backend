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

    const wisdomPageConfig = await WisdomPageConfig.findOneAndUpdate(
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
