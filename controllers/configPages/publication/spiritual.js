const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PublicationSpiritualConfig = require("../../../models/configPages/publication/spiritual");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createOrUpdatePublicationSpiritualConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const cleanedWebImages = {
      desk_banner_image: cleanS3Path(web?.web_images?.desk_banner_image),
      mob_banner_image: cleanS3Path(web?.web_images?.mob_banner_image),
      thumbnail_image: cleanS3Path(web?.web_images?.thumbnail_image),
      advertisement_image: cleanS3Path(web?.web_images?.advertisement_image),
    };

    const cleanedAppImage = {
      app_banner_image: cleanS3Path(app?.app_images?.app_banner_image),
      app_thumbnail_image: cleanS3Path(app?.app_images?.app_thumbnail_image),
    };

    const publicationSpiritualConfig =
      await PublicationSpiritualConfig.findOneAndUpdate(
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
                otherDescription: web?.desk?.otherDescription,
                configCardDescription: web?.desk?.configCardDescription,
              },
              mob: {
                title: web?.mob?.title,
                description: web?.mob?.description,
                fulldescription: web?.mob?.fulldescription,
                otherDescription: web?.mob?.otherDescription,
                configCardDescription: web?.mob?.configCardDescription,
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
      message: "Publication Spiritual Configuration Updated Successfully",
      data: publicationSpiritualConfig,
    });
  }
);

const getPublicationSpiritualConfig = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;

    // language : 'en' or 'hi'
    const publicationSpiritual = await PublicationSpiritualConfig.findOne({});
    if (!publicationSpiritual) {
      return next(
        new ErrorHandler(
          "NO Publication Spiritual Config is Found or Fetched",
          404
        )
      );
    }

    if (publicationSpiritual.web.web_images) {
      if (publicationSpiritual.web.web_images.desk_banner_image) {
        publicationSpiritual.web.web_images.desk_banner_image =
          await getFullS3Url(
            publicationSpiritual.web.web_images.desk_banner_image
          );
      }
      if (publicationSpiritual.web.web_images.mob_banner_image) {
        publicationSpiritual.web.web_images.mob_banner_image =
          await getFullS3Url(
            publicationSpiritual.web.web_images.mob_banner_image
          );
      }
      if (publicationSpiritual.web.web_images.thumbnail_image) {
        publicationSpiritual.web.web_images.thumbnail_image =
          await getFullS3Url(
            publicationSpiritual.web.web_images.thumbnail_image
          );
      }
      if (publicationSpiritual.web.web_images.advertisement_image) {
        publicationSpiritual.web.web_images.advertisement_image =
          await getFullS3Url(
            publicationSpiritual.web.web_images.advertisement_image
          );
      }
    }

    if (publicationSpiritual.app.app_images.app_banner_image) {
      publicationSpiritual.app.app_images.app_banner_image = await getFullS3Url(
        publicationSpiritual.app.app_images.app_banner_image
      );
    }
    if (publicationSpiritual.app.app_images.app_thumbnail_image) {
      publicationSpiritual.app.app_images.app_thumbnail_image =
        await getFullS3Url(
          publicationSpiritual.app.app_images.app_thumbnail_image
        );
    }

    res.status(200).json({
      success: true,
      message: "Publication Config Spiritual Data is Fetched Successfully",
      data: publicationSpiritual,
    });
  }
);

// For User End
const getPublicationSpiritualConfigForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";
    const publicationSpiritual = await PublicationSpiritualConfig.findOne({});
    if (!publicationSpiritual) {
      return next(
        new ErrorHandler(
          "NO Publication Spiritual Config is Found or Fetched",
          404
        )
      );
    }

    // Format image URLs
    const deskBannerImage = publicationSpiritual.web.web_images
      ?.desk_banner_image
      ? await getFullS3Url(
          publicationSpiritual.web.web_images.desk_banner_image
        )
      : null;
    const mobBannerImage = publicationSpiritual.web.web_images?.mob_banner_image
      ? await getFullS3Url(publicationSpiritual.web.web_images.mob_banner_image)
      : null;
    const thumbnailImage = publicationSpiritual.web.web_images?.thumbnail_image
      ? await getFullS3Url(publicationSpiritual.web.web_images.thumbnail_image)
      : null;
    const advertisement_image = publicationSpiritual.web.web_images
      ?.advertisement_image
      ? await getFullS3Url(
          publicationSpiritual.web.web_images.advertisement_image
        )
      : null;

    const appBannerImage = publicationSpiritual.app.app_images?.app_banner_image
      ? await getFullS3Url(publicationSpiritual.app.app_images.app_banner_image)
      : null;
    const appThumbnailImage = publicationSpiritual.app.app_images
      ?.app_thumbnail_image
      ? await getFullS3Url(
          publicationSpiritual.app.app_images.app_thumbnail_image
        )
      : null;

    // Return simplified data structure with both desk and mob in web
    const formattedData = {
      meta: {
        metatitle: publicationSpiritual.metaTitle,
        metadescription: publicationSpiritual.metaDescription,
        metakeyword: publicationSpiritual.metaKeyword,
      },
      web: {
        desk: {
          title: publicationSpiritual.web.desk.title[language],
          description: publicationSpiritual.web.desk.description[language],
          fulldescription:
            publicationSpiritual.web.desk.fulldescription[language],
          otherDescription:
            publicationSpiritual.web.desk.otherDescription[language],
          configCardDescription:
            publicationSpiritual.web.desk.configCardDescription[language],
        },
        mob: {
          title: publicationSpiritual.web.mob.title[language],
          description: publicationSpiritual.web.mob.description[language],
          fulldescription:
            publicationSpiritual.web.mob.fulldescription[language],
          otherDescription:
            publicationSpiritual.web.mob.otherDescription[language],
          configCardDescription:
            publicationSpiritual.web.mob.configCardDescription[language],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          thumbnailImage,
          advertisement_image,
        },
        links: publicationSpiritual.web.advertisement_link,
      },
      app: {
        title: publicationSpiritual.app.title[language],
        description: publicationSpiritual.app.description[language],
        images: {
          appBannerImage,
          appThumbnailImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message: "Publication Config Spiritual Data is Fetched Successfully",
      data: formattedData, // Simplified structure returned
    });
  }
);

module.exports = {
  createOrUpdatePublicationSpiritualConfig,
  getPublicationSpiritualConfig,
  getPublicationSpiritualConfigForUser,
};
