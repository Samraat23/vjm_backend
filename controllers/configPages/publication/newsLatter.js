const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PublicationNewsLatterConfig = require("../../../models/configPages/publication/newsLatter");
const { cleanLocalPath} = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createOrUpdatePublicationNewsLatterConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const cleanedWebImages = {
      desk_banner_image: cleanLocalPath(web?.web_images?.desk_banner_image),
      mob_banner_image: cleanLocalPath(web?.web_images?.mob_banner_image),
      thumbnail_image: cleanLocalPath(web?.web_images?.thumbnail_image),
      advertisement_image: cleanLocalPath(web?.web_images?.advertisement_image),
    };

    const cleanedAppImage = {
      app_banner_image: cleanLocalPath(app?.app_images?.app_banner_image),
      app_thumbnail_image: cleanLocalPath(app?.app_images?.app_thumbnail_image),
    };

    const publicationNewsLatterConfig = await PublicationNewsLatterConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          web: {
            web_images: cleanedWebImages,
            advertisement_link: web?.advertisement_link,
            advertisement_status: web?.advertisement_status,
            desk: {
              title: web?.desk?.title,
              description: web?.desk?.description,
              fulldescription: web?.desk?.fulldescription,
              configCardDescription: web?.desk?.configCardDescription
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
              fulldescription: web?.mob?.fulldescription,
              configCardDescription: web?.mob?.configCardDescription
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
      message: "Publication NewsLatter Configuration Updated Successfully",
      data: publicationNewsLatterConfig,
    });
  }
);

exports.getPublicationNewsLatterConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;


  // language : 'en' or 'hi'
  const publicationNewsLatter = await PublicationNewsLatterConfig.findOne({});
  if (!publicationNewsLatter) {
    return next(
      new ErrorHandler("NO Publication NewsLatter Config is Found or Fetched", 404)
    );
  }

  if (publicationNewsLatter.web.web_images) {
    if (publicationNewsLatter.web.web_images.desk_banner_image) {
      publicationNewsLatter.web.web_images.desk_banner_image = `${url}public${publicationNewsLatter.web.web_images.desk_banner_image}`;
    }
    if (publicationNewsLatter.web.web_images.mob_banner_image) {
      publicationNewsLatter.web.web_images.mob_banner_image = `${url}public${publicationNewsLatter.web.web_images.mob_banner_image}`;
    }
    if (publicationNewsLatter.web.web_images.thumbnail_image) {
      publicationNewsLatter.web.web_images.thumbnail_image = `${url}public${publicationNewsLatter.web.web_images.thumbnail_image}`;
    }
    if (publicationNewsLatter.web.web_images.advertisement_image) {
      publicationNewsLatter.web.web_images.advertisement_image = `${url}public${publicationNewsLatter.web.web_images.advertisement_image}`;
    }
  }

  if (publicationNewsLatter.app.app_images.app_banner_image) {
    publicationNewsLatter.app.app_images.app_banner_image = `${url}public${publicationNewsLatter.app.app_images.app_banner_image}`;
  }
  if (publicationNewsLatter.app.app_images.app_thumbnail_image) {
    publicationNewsLatter.app.app_images.app_thumbnail_image = `${url}public${publicationNewsLatter.app.app_images.app_thumbnail_image}`;
  }


  res.status(200).json({
    success: true,
    message: "Publication Config NewsLatter Data is Fetched Successfully",
    data: publicationNewsLatter,
  });
});


// For User End
exports.getPublicationNewsLatterConfigForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en"; 
  const publicationNewsLatter = await PublicationNewsLatterConfig.findOne({});
  if (!publicationNewsLatter) {
    return next(
      new ErrorHandler("NO Publication NewsLatter Config is Found or Fetched", 404)
    );
  }

  // Format image URLs
  const deskBannerImage = publicationNewsLatter.web.web_images?.desk_banner_image
    ? `${url}public${publicationNewsLatter.web.web_images.desk_banner_image}`
    : null;
  const mobBannerImage = publicationNewsLatter.web.web_images?.mob_banner_image
    ? `${url}public${publicationNewsLatter.web.web_images.mob_banner_image}`
    : null;
  const thumbnailImage = publicationNewsLatter.web.web_images?.thumbnail_image
    ? `${url}public${publicationNewsLatter.web.web_images.thumbnail_image}`
    : null;
  const advertisement_image = publicationNewsLatter.web.web_images?.advertisement_image
    ? `${url}public${publicationNewsLatter.web.web_images.advertisement_image}`
    : null;

  const appBannerImage = publicationNewsLatter.app.app_images?.app_banner_image
    ? `${url}public${publicationNewsLatter.app.app_images.app_banner_image}`
    : null;
  const appThumbnailImage = publicationNewsLatter.app.app_images?.app_thumbnail_image
    ? `${url}public${publicationNewsLatter.app.app_images.app_thumbnail_image}`
    : null;

  // Return simplified data structure with both desk and mob in web
  const formattedData = {
    meta: {
      metatitle: publicationNewsLatter.metaTitle,
      metadescription: publicationNewsLatter.metaDescription,
      metakeyword: publicationNewsLatter.metaKeyword,
    },
    web: {
      desk: {
        title: publicationNewsLatter.web.desk.title[language],
        description: publicationNewsLatter.web.desk.description[language],
        fulldescription: publicationNewsLatter.web.desk.fulldescription[language],
        configCardDescription: publicationNewsLatter.web.desk.configCardDescription[language]
      },
      mob: {
        title: publicationNewsLatter.web.mob.title[language],
        description: publicationNewsLatter.web.mob.description[language],
        fulldescription: publicationNewsLatter.web.mob.fulldescription[language],
        configCardDescription: publicationNewsLatter.web.mob.configCardDescription[language]
      },
      images: {
        deskBannerImage,
        mobBannerImage,
        thumbnailImage,
        advertisement_image,
      },
      links: publicationNewsLatter.web.advertisement_link,
    },
    app: {
      title: publicationNewsLatter.app.title[language],
      description: publicationNewsLatter.app.description[language],
      images: {
        appBannerImage,
        appThumbnailImage
      },
    },
  };

  res.status(200).json({
    success: true,
    message: "Publication Config NewsLatter Data is Fetched Successfully",
    data: formattedData, // Simplified structure returned
  });
});