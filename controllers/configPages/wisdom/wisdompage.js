const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const WisdomPageConfig = require("../../../models/configPages/wisdom/wisdompage");



exports.createOrUpdateWisdomPageConfig = catchAsyncErrors(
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

    console.log("The Web_Images value is:", cleanedWebImages);
    console.log("The App_Images value is:", cleanedAppImage);
    
    const wisdomPageConfig = await WisdomPageConfig.findOneAndUpdate(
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


  if (wisdomPage.web.web_images) {
    if (wisdomPage.web.web_images.desk_banner_image) {
      wisdomPage.web.web_images.desk_banner_image = `${url}public${wisdomPage.web.web_images.desk_banner_image}`;
    }
    if (wisdomPage.web.web_images.mob_banner_image) {
      wisdomPage.web.web_images.mob_banner_image = `${url}public${wisdomPage.web.web_images.mob_banner_image}`;
    }
  }

  if (wisdomPage.app.app_images.app_banner_image) {
    wisdomPage.app.app_images.app_banner_image = `${url}public${wisdomPage.app.app_images.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Page Data is Fetched Successfully",
    wisdomPageData: wisdomPage,
  });
});


exports.getWisdomPageConfigForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en"; // Default to 'en' if language is not provided
  console.log("The language is:", language);
  const wisdomPage = await WisdomPageConfig.findOne({});
  if (!wisdomPage) {
    return next(
      new ErrorHandler("NO Wisdom Page Config is Found or Fetched", 404)
    );
  }


  console.log("The wisdomPage value is:", wisdomPage)
  // Format image URLs
  const deskBannerImage = wisdomPage.web.web_images?.desk_banner_image
    ? `${url}public${wisdomPage.web.web_images.desk_banner_image}`
    : null;

  const mobBannerImage = wisdomPage.web.web_images?.mob_banner_image
    ? `${url}public${wisdomPage.web.web_images.mob_banner_image}`
    : null;

  const appBannerImage = wisdomPage.app.app_images?.app_banner_image
    ? `${url}public${wisdomPage.app.app_images.app_banner_image}`
    : null;

  // Format the response with dynamic language selection
  const formattedData = {
    meta: {
      title: wisdomPage.metaTitle,
      description: wisdomPage.metaDescription,
      keyword: wisdomPage.metaKeyword,
    },
    web: {
      desk: {
        title: wisdomPage.web.desk.title?.[language],
        description: wisdomPage.web.desk.description?.[language],
      },
      mob: {
        title: wisdomPage.web.mob.title?.[language],
        description: wisdomPage.web.mob.description?.[language],
      },
      images: {
        deskBannerImage,
        mobBannerImage,
      },
    },
    app: {
      title: wisdomPage.app.title?.[language],
      description: wisdomPage.app.description?.[language],
      images: {
        appBannerImage,
      },
    },
  };


  console.log("formattedData", formattedData)

  res.status(200).json({
    success: true,
    message: "Wisdom Config Page Data is Fetched Successfully",
    data: formattedData,
  });
});
