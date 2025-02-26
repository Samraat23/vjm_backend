const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PressReleaseConfig = require("../../../models/configPages/news/pressRelease");
const { cleanPathURL } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createOrUpdatePressReleaseConfig = catchAsyncErrors(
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
      advertisement_image: cleanPathURL(web?.web_images?.advertisement_image),
    };

    const cleanedAppImage = {
      app_banner_image: cleanPathURL(app?.app_images?.app_banner_image),
      app_thumbnail_image: cleanPathURL(app?.app_images?.app_thumbnail_image),
    };

    const pressReleaseConfig = await PressReleaseConfig.findOneAndUpdate(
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
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
              fulldescription: web?.mob?.fulldescription,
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
      message: "News Press Release Configuration Updated Successfully",
      data: pressReleaseConfig,
    });
  }
);

exports.getPressReleaseConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;


  // language : 'en' or 'hi'
  const pressRelease = await PressReleaseConfig.findOne({});
  if (!pressRelease) {
    return next(
      new ErrorHandler("NO News Press Release Config is Found or Fetched", 404)
    );
  }

  if (pressRelease.web.web_images) {
    if (pressRelease.web.web_images.desk_banner_image) {
      pressRelease.web.web_images.desk_banner_image = `${url}public${pressRelease.web.web_images.desk_banner_image}`;
    }
    if (pressRelease.web.web_images.mob_banner_image) {
      pressRelease.web.web_images.mob_banner_image = `${url}public${pressRelease.web.web_images.mob_banner_image}`;
    }
    if (pressRelease.web.web_images.advertisement_image) {
      pressRelease.web.web_images.advertisement_image = `${url}public${pressRelease.web.web_images.advertisement_image}`;
    }
  }

  if (pressRelease.app.app_images.app_banner_image) {
    pressRelease.app.app_images.app_banner_image = `${url}public${pressRelease.app.app_images.app_banner_image}`;
  }
  if (pressRelease.app.app_images.app_thumbnail_image) {
    pressRelease.app.app_images.app_thumbnail_image = `${url}public${pressRelease.app.app_images.app_thumbnail_image}`;
  }


  res.status(200).json({
    success: true,
    message: "News Press Release Data is Fetched Successfully",
    data: pressRelease,
  });
});


// For User End
exports.getPressReleaseConfigForUser = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";
    const pressRelease = await PressReleaseConfig.findOne({});
    
    if (!pressRelease) {
      return next(
        new ErrorHandler("NO News Press Release Config is Found or Fetched", 404)
      );
    }
  
    // Format image URLs
    const deskBannerImage = pressRelease.web.web_images?.desk_banner_image
      ? `${url}public${pressRelease.web.web_images.desk_banner_image}`
      : null;
    const mobBannerImage = pressRelease.web.web_images?.mob_banner_image
      ? `${url}public${pressRelease.web.web_images.mob_banner_image}`
      : null;
  
    // Check advertisement status before setting advertisement link and image
    let advertisement_image = "";
    let advertisement_link = "";
    
    if (pressRelease.web.advertisement_status) {
      advertisement_image = pressRelease.web.web_images?.advertisement_image
        ? `${url}public${pressRelease.web.web_images.advertisement_image}`
        : null;
      advertisement_link = pressRelease.web?.advertisement_link || "";
    }
  
    const appBannerImage = pressRelease.app.app_images?.app_banner_image
      ? `${url}public${pressRelease.app.app_images.app_banner_image}`
      : null;
    const appThumbnailImage = pressRelease.app.app_images?.app_thumbnail_image
      ? `${url}public${pressRelease.app.app_images.app_thumbnail_image}`
      : null;
  
    // Return simplified data structure with both desk and mob in web
    const formattedData = {
      meta: {
        metatitle: pressRelease.metaTitle,
        metadescription: pressRelease.metaDescription,
        metakeyword: pressRelease.metaKeyword,
      },
      web: {
        desk: {
          title: pressRelease.web.desk.title[language],
          description: pressRelease.web.desk.description[language],
          fulldescription: pressRelease.web.desk.fulldescription[language],
        },
        mob: {
          title: pressRelease.web.mob.title[language],
          description: pressRelease.web.mob.description[language],
          fulldescription: pressRelease.web.mob.fulldescription[language],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          ...(advertisement_image && { advertisement_image }), // Set only if not null
        },
        ...(advertisement_link && { links: advertisement_link }),
      },
      app: {
        title: pressRelease.app.title[language],
        description: pressRelease.app.description[language],
        images: {
          appBannerImage,
          appThumbnailImage,
        },
      },
    };
  
    res.status(200).json({
      success: true,
      message: "News Press Release Config is Fetched Successfully",
      data: formattedData, // Simplified structure returned
    });
  });
  