const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const FeaturedStoriesConfig = require("../../../models/configPages/news/featuredStories");
const { cleanPathURL } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createOrUpdateFeaturedStoriesConfig = catchAsyncErrors(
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

    const featuredStoriesConfig = await FeaturedStoriesConfig.findOneAndUpdate(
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
      message: "News Featured Stories Configuration Updated Successfully",
      data: featuredStoriesConfig,
    });
  }
);

exports.getFeaturedStoriesConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;


  // language : 'en' or 'hi'
  const featuredStories = await FeaturedStoriesConfig.findOne({});
  if (!featuredStories) {
    return next(
      new ErrorHandler("NO News Featured Stories Config is Found or Fetched", 404)
    );
  }

  if (featuredStories.web.web_images) {
    if (featuredStories.web.web_images.desk_banner_image) {
      featuredStories.web.web_images.desk_banner_image = `${url}public${featuredStories.web.web_images.desk_banner_image}`;
    }
    if (featuredStories.web.web_images.mob_banner_image) {
      featuredStories.web.web_images.mob_banner_image = `${url}public${featuredStories.web.web_images.mob_banner_image}`;
    }
    if (featuredStories.web.web_images.advertisement_image) {
      featuredStories.web.web_images.advertisement_image = `${url}public${featuredStories.web.web_images.advertisement_image}`;
    }
  }

  if (featuredStories.app.app_images.app_banner_image) {
    featuredStories.app.app_images.app_banner_image = `${url}public${featuredStories.app.app_images.app_banner_image}`;
  }
  if (featuredStories.app.app_images.app_thumbnail_image) {
    featuredStories.app.app_images.app_thumbnail_image = `${url}public${featuredStories.app.app_images.app_thumbnail_image}`;
  }


  res.status(200).json({
    success: true,
    message: "News Featured Stories Data is Fetched Successfully",
    data: featuredStories,
  });
});


// For User End
exports.getFeaturedStoriesConfigForUser = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";
    const featuredStories = await FeaturedStoriesConfig.findOne({});
    
    if (!featuredStories) {
      return next(
        new ErrorHandler("NO News Featured Stories Config is Found or Fetched", 404)
      );
    }
  
    // Format image URLs
    const deskBannerImage = featuredStories.web.web_images?.desk_banner_image
      ? `${url}public${featuredStories.web.web_images.desk_banner_image}`
      : null;
    const mobBannerImage = featuredStories.web.web_images?.mob_banner_image
      ? `${url}public${featuredStories.web.web_images.mob_banner_image}`
      : null;
  
    // Check advertisement status before setting advertisement link and image
    let advertisement_image = "";
    let advertisement_link = "";
    
    if (featuredStories.web.advertisement_status) {
      advertisement_image = featuredStories.web.web_images?.advertisement_image
        ? `${url}public${featuredStories.web.web_images.advertisement_image}`
        : null;
      advertisement_link = featuredStories.web.advertisement_link || "";
    }
  
    const appBannerImage = featuredStories.app.app_images?.app_banner_image
      ? `${url}public${featuredStories.app.app_images.app_banner_image}`
      : null;
    const appThumbnailImage = featuredStories.app.app_images?.app_thumbnail_image
      ? `${url}public${featuredStories.app.app_images.app_thumbnail_image}`
      : null;
  
    // Return simplified data structure with both desk and mob in web
    const formattedData = {
      meta: {
        metatitle: featuredStories.metaTitle,
        metadescription: featuredStories.metaDescription,
        metakeyword: featuredStories.metaKeyword,
      },
      web: {
        desk: {
          title: featuredStories.web.desk.title[language],
          description: featuredStories.web.desk.description[language],
          fulldescription: featuredStories.web.desk.fulldescription[language],
        },
        mob: {
          title: featuredStories.web.mob.title[language],
          description: featuredStories.web.mob.description[language],
          fulldescription: featuredStories.web.mob.fulldescription[language],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          ...(advertisement_image && { advertisement_image }), // Set only if not null
        },
        ...(advertisement_link && { links: advertisement_link }), // Set only if not null
        advertisement_status: featuredStories.web.advertisement_status,
      },
      app: {
        title: featuredStories.app.title[language],
        description: featuredStories.app.description[language],
        images: {
          appBannerImage,
          appThumbnailImage,
        },
      },
    };
  
    res.status(200).json({
      success: true,
      message: "News Featured Stories Config is Fetched Successfully",
      data: formattedData, // Simplified structure returned
    });
  });
  