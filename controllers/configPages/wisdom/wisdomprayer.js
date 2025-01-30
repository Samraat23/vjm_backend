const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const WisdomPrayerConfig = require("../../../models/configPages/wisdom/wisdomprayer");

exports.createOrUpdateWisdomPrayerConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { title, metaTitle, metaDescription, metaKeyword, web, app } = req.body;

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

    const wisdomPrayerConfig = await WisdomPrayerConfig.findOneAndUpdate(
      {},
      {
        $set: {
          title,
          metaTitle,
          metaDescription,
          metaKeyword,
          web: {
            web_images: cleanedWebImages,
            desk: {
              title: web?.desk?.title,
              description: web?.desk?.description,
              fulldescription: web?.desk?.fulldescription
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
              fulldescription: web?.desk?.fulldescription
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

exports.getWisdomPrayerConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;


  // language : 'en' or 'hi'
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


// For User End
exports.getWisdomPrayerConfigForUser = catchAsyncErrors(async (req, res, next) => {
  console.log("getWisdomPrayerConfigForUser", req.query);
  const url = process.env.SERVER_URL;
  const language = req.query.language || "en"; // Default to English if not provided

  const wisdomPrayer = await WisdomPrayerConfig.findOne({});
  if (!wisdomPrayer) {
    return next(
      new ErrorHandler("NO Wisdom Prayer Config is Found or Fetched", 404)
    );
  }

  // Format image URLs
  const deskBannerImage = wisdomPrayer.web.web_images?.desk_banner_image
    ? `${url}public${wisdomPrayer.web.web_images.desk_banner_image}`
    : null;
  const mobBannerImage = wisdomPrayer.web.web_images?.mob_banner_image
    ? `${url}public${wisdomPrayer.web.web_images.mob_banner_image}`
    : null;

  const appBannerImage = wisdomPrayer.app.app_images?.app_banner_image
    ? `${url}public${wisdomPrayer.app.app_images.app_banner_image}`
    : null;

  // Return simplified data structure with both desk and mob in web
  const formattedData = {
    meta: {
      title: wisdomPrayer.title,
      metatitle: wisdomPrayer.metaTitle,
      metadescription: wisdomPrayer.metaDescription,
      metakeyword: wisdomPrayer.metaKeyword,
    },
    web: {
      desk: {
        title: wisdomPrayer.web.desk.title[language],
        description: wisdomPrayer.web.desk.description[language],
        fulldescription: wisdomPrayer.web.desk.fulldescription[language],
      },
      mob: {
        title: wisdomPrayer.web.mob.title[language],
        description: wisdomPrayer.web.mob.description[language],
        fulldescription: wisdomPrayer.web.mob.fulldescription[language],
      },
      images: {
        deskBannerImage,
        mobBannerImage,
      },
    },
    app: {
      title: wisdomPrayer.app.title[language],
      description: wisdomPrayer.app.description[language],
      images: {
        appBannerImage,
      },
    },
  };


  console.log("formattedData", formattedData);

  res.status(200).json({
    success: true,
    message: "Wisdom Config Prayer Data is Fetched Successfully",
    data: formattedData, // Simplified structure returned
  });
});







