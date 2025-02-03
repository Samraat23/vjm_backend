const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PublicationEbookConfig = require("../../../models/publication/books/ebookConfigModel");
const { cleanPathURL } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createOrUpdatePublicationEbookConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { title, metaTitle, metaDescription, metaKeyword, web, app } = req.body;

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

    const publicationEbookConfig = await PublicationEbookConfig.findOneAndUpdate(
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
      message: "Publication Ebook Configuration Updated Successfully",
      data: publicationEbookConfig,
    });
  }
);

exports.getPublicationEbookConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;


  // language : 'en' or 'hi'
  const publicationEbook = await PublicationEbookConfig.findOne({});
  if (!publicationEbook) {
    return next(
      new ErrorHandler("NO Publication Ebook Config is Found or Fetched", 404)
    );
  }

  if (publicationEbook.web.web_images) {
    if (publicationEbook.web.web_images.desk_banner_image) {
      publicationEbook.web.web_images.desk_banner_image = `${url}public${publicationEbook.web.web_images.desk_banner_image}`;
    }
    if (publicationEbook.web.web_images.mob_banner_image) {
      publicationEbook.web.web_images.mob_banner_image = `${url}public${publicationEbook.web.web_images.mob_banner_image}`;
    }
  }

  if (publicationEbook.app.app_images.app_banner_image) {
    publicationEbook.app.app_images.app_banner_image = `${url}public${publicationEbook.app.app_images.app_banner_image}`;
  }


  res.status(200).json({
    success: true,
    message: "Publication Config Ebook Data is Fetched Successfully",
    data: publicationEbook,
  });
});


// For User End
exports.getPublicationEbookConfigForUser = catchAsyncErrors(async (req, res, next) => {
  console.log("getPublicationEbookConfigForUser", req.query);
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en"; // Default to English if not provided
  console.log("lanaguage data", language)
  const publicationEbook = await PublicationEbookConfig.findOne({});
  if (!publicationEbook) {
    return next(
      new ErrorHandler("NO Publication Ebook Config is Found or Fetched", 404)
    );
  }

  // Format image URLs
  const deskBannerImage = publicationEbook.web.web_images?.desk_banner_image
    ? `${url}public${publicationEbook.web.web_images.desk_banner_image}`
    : null;
  const mobBannerImage = publicationEbook.web.web_images?.mob_banner_image
    ? `${url}public${publicationEbook.web.web_images.mob_banner_image}`
    : null;

  const appBannerImage = publicationEbook.app.app_images?.app_banner_image
    ? `${url}public${publicationEbook.app.app_images.app_banner_image}`
    : null;

  // Return simplified data structure with both desk and mob in web
  const formattedData = {
    meta: {
      title: publicationEbook.title,
      metatitle: publicationEbook.metaTitle,
      metadescription: publicationEbook.metaDescription,
      metakeyword: publicationEbook.metaKeyword,
    },
    web: {
      desk: {
        title: publicationEbook.web.desk.title[language],
        description: publicationEbook.web.desk.description[language],
        fulldescription: publicationEbook.web.desk.fulldescription[language],
      },
      mob: {
        title: publicationEbook.web.mob.title[language],
        description: publicationEbook.web.mob.description[language],
        fulldescription: publicationEbook.web.mob.fulldescription[language],
      },
      images: {
        deskBannerImage,
        mobBannerImage,
      },
    },
    app: {
      title: publicationEbook.app.title[language],
      description: publicationEbook.app.description[language],
      images: {
        appBannerImage,
      },
    },
  };


  console.log("formattedData", formattedData);

  res.status(200).json({
    success: true,
    message: "Publication Config Ebook Data is Fetched Successfully",
    data: formattedData, // Simplified structure returned
  });
});







