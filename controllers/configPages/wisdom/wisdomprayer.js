const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const WisdomPrayerConfig = require("../../../models/configPages/wisdom/wisdomprayer");

exports.createOrUpdateWisdomPrayerConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const wisdomPrayerConfig = await WisdomPrayerConfig.findOneAndUpdate(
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
              fulldescription : web?.desk?.fulldescription
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
              fulldescription : web?.desk?.fulldescription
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
      message: "Wisdom Prayer Configuration Updated Successfully",
      data: wisdomPrayerConfig,
    });
  }
);

exports.getWisdomPrayerConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const wisdomPrayer = await WisdomPrayerConfig.findOne({});
  if (!wisdomPrayer) {
    return next(
      new ErrorHandler("NO Wisdom Prayer Config is Found or Fetched", 404)
    );
  }

  if (wisdomPrayer.web.web_images) {
    if (wisdomPrayer.web.web_images.desk_banner_image) {
      wisdomPrayer.web.web_images.desk_banner_image = `${url}public${wisdomPrayer.web.web_images.desk_banner_image}`;
    }
    if (wisdomPrayer.web.web_images.mob_banner_image) {
      wisdomPrayer.web.web_images.mob_banner_image = `${url}public${wisdomPrayer.web.web_images.mob_banner_image}`;
    }
  }

  if (wisdomPrayer.app.app_images.app_banner_image) {
    wisdomPrayer.app.app_images.app_banner_image = `${url}public${wisdomPrayer.app.app_images.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Prayer Data is Fetched Successfully",
    wisdomPrayerData: wisdomPrayer,
  });
});