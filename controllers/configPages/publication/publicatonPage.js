const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PublicationPageConfig = require("../../../models/configPages/publication/publicationPageModel");
const { cleanPathURL } = require("../../../utils/configUtils/cleanPathURL");

exports.createOrUpdatePublicationPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }
    
    const cleanedWebImages = {
      desk_banner_image: cleanPathURL(web?.web_images?.desk_banner_image),
      mob_banner_image: cleanPathURL(web?.web_images?.mob_banner_image),
    };

    const cleanedAppImage = {
      app_banner_image: cleanPathURL(app?.app_images?.app_banner_image),
    };

    console.log("The Web_Images value is:", cleanedWebImages);
    console.log("The App_Images value is:", cleanedAppImage);
    
    const publicationPageConfig = await PublicationPageConfig.findOneAndUpdate(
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
      message: "Publication Page Configuration Updated Successfully",
      data: publicationPageConfig,
    });
  }
);

exports.getPublicationPageConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const publicationPage = await PublicationPageConfig.findOne({});
  if (!publicationPage) {
    return next(
      new ErrorHandler("NO Publication Page Config is Found or Fetched", 404)
    );
  }


  if (publicationPage.web.web_images) {
    if (publicationPage.web.web_images.desk_banner_image) {
      publicationPage.web.web_images.desk_banner_image = `${url}public${publicationPage.web.web_images.desk_banner_image}`;
    }
    if (publicationPage.web.web_images.mob_banner_image) {
      publicationPage.web.web_images.mob_banner_image = `${url}public${publicationPage.web.web_images.mob_banner_image}`;
    }
  }

  if (publicationPage.app.app_images.app_banner_image) {
    publicationPage.app.app_images.app_banner_image = `${url}public${publicationPage.app.app_images.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "Publication Config Page Data is Fetched Successfully",
    publicationPageData: publicationPage,
  });
});


exports.getPublicationPageConfigForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en"; // Default to 'en' if language is not provided
  console.log("The language is:", language);
  const publicationPage = await PublicationPageConfig.findOne({});
  if (!publicationPage) {
    return next(
      new ErrorHandler("NO Publication Page Config is Found or Fetched", 404)
    );
  }


  console.log("The publicationPage value is:", publicationPage)
  // Format image URLs
  const deskBannerImage = publicationPage.web.web_images?.desk_banner_image
    ? `${url}public${publicationPage.web.web_images.desk_banner_image}`
    : null;

  const mobBannerImage = publicationPage.web.web_images?.mob_banner_image
    ? `${url}public${publicationPage.web.web_images.mob_banner_image}`
    : null;

  const appBannerImage = publicationPage.app.app_images?.app_banner_image
    ? `${url}public${publicationPage.app.app_images.app_banner_image}`
    : null;

  // Format the response with dynamic language selection
  const formattedData = {
    meta: {
      title: publicationPage.metaTitle,
      description: publicationPage.metaDescription,
      keyword: publicationPage.metaKeyword,
    },
    web: {
      desk: {
        title: publicationPage.web.desk.title?.[language],
        description: publicationPage.web.desk.description?.[language],
      },
      mob: {
        title: publicationPage.web.mob.title?.[language],
        description: publicationPage.web.mob.description?.[language],
      },
      images: {
        deskBannerImage,
        mobBannerImage,
      },
    },
    app: {
      title: publicationPage.app.title?.[language],
      description: publicationPage.app.description?.[language],
      images: {
        appBannerImage,
      },
    },
  };


  console.log("formattedData", formattedData)

  res.status(200).json({
    success: true,
    message: "Publication Config Page Data is Fetched Successfully",
    data: formattedData,
  });
});
