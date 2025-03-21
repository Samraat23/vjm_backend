const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PublicationNewsLetterConfig = require("../../../models/configPages/publication/newsLetter");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createOrUpdatePublicationNewsLetterConfig = catchAsyncErrors(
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

    const publicationNewsLetterConfig =
      await PublicationNewsLetterConfig.findOneAndUpdate(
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
                configCardDescription: web?.desk?.configCardDescription,
              },
              mob: {
                title: web?.mob?.title,
                description: web?.mob?.description,
                fulldescription: web?.mob?.fulldescription,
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
      message: "Publication NewsLetter Configuration Updated Successfully",
      data: publicationNewsLetterConfig,
    });
  }
);

const getPublicationNewsLetterConfig = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;

    // language : 'en' or 'hi'
    const publicationNewsLetter = await PublicationNewsLetterConfig.findOne({});
    if (!publicationNewsLetter) {
      return res.status(200).json({
        success: false,
        message: "NO Publication NewsLetter Config is Found or Fetched",
        data: {},
      });
    }

    if (publicationNewsLetter.web.web_images) {
      if (publicationNewsLetter.web.web_images.desk_banner_image) {
        publicationNewsLetter.web.web_images.desk_banner_image =
          await getFullS3Url(
            publicationNewsLetter.web.web_images.desk_banner_image
          );
      }
      if (publicationNewsLetter.web.web_images.mob_banner_image) {
        publicationNewsLetter.web.web_images.mob_banner_image =
          await getFullS3Url(
            publicationNewsLetter.web.web_images.mob_banner_image
          );
      }
      if (publicationNewsLetter.web.web_images.thumbnail_image) {
        publicationNewsLetter.web.web_images.thumbnail_image =
          await getFullS3Url(
            publicationNewsLetter.web.web_images.thumbnail_image
          );
      }
      if (publicationNewsLetter.web.web_images.advertisement_image) {
        publicationNewsLetter.web.web_images.advertisement_image =
          await getFullS3Url(
            publicationNewsLetter.web.web_images.advertisement_image
          );
      }
    }

    if (publicationNewsLetter.app.app_images.app_banner_image) {
      publicationNewsLetter.app.app_images.app_banner_image =
        await getFullS3Url(
          publicationNewsLetter.app.app_images.app_banner_image
        );
    }
    if (publicationNewsLetter.app.app_images.app_thumbnail_image) {
      publicationNewsLetter.app.app_images.app_thumbnail_image =
        await getFullS3Url(
          publicationNewsLetter.app.app_images.app_thumbnail_image
        );
    }

    res.status(200).json({
      success: true,
      message: "Publication Config NewsLetter Data is Fetched Successfully",
      data: publicationNewsLetter,
    });
  }
);

// For User End
const getPublicationNewsLetterConfigForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";
    const publicationNewsLetter = await PublicationNewsLetterConfig.findOne({});
    if (!publicationNewsLetter) {
      return next(
        new ErrorHandler(
          "NO Publication NewsLetter Config is Found or Fetched",
          404
        )
      );
    }

    // Format image URLs
    const deskBannerImage = publicationNewsLetter.web.web_images
      ?.desk_banner_image
      ? await getFullS3Url(
          publicationNewsLetter.web.web_images.desk_banner_image
        )
      : null;
    const mobBannerImage = publicationNewsLetter.web.web_images
      ?.mob_banner_image
      ? await getFullS3Url(
          publicationNewsLetter.web.web_images.mob_banner_image
        )
      : null;
    const thumbnailImage = publicationNewsLetter.web.web_images?.thumbnail_image
      ? await getFullS3Url(publicationNewsLetter.web.web_images.thumbnail_image)
      : null;
    const advertisement_image = publicationNewsLetter.web.web_images
      ?.advertisement_image
      ? await getFullS3Url(
          publicationNewsLetter.web.web_images.advertisement_image
        )
      : null;

    const appBannerImage = publicationNewsLetter.app.app_images
      ?.app_banner_image
      ? await getFullS3Url(
          publicationNewsLetter.app.app_images.app_banner_image
        )
      : null;
    const appThumbnailImage = publicationNewsLetter.app.app_images
      ?.app_thumbnail_image
      ? await getFullS3Url(
          publicationNewsLetter.app.app_images.app_thumbnail_image
        )
      : null;

    // Return simplified data structure with both desk and mob in web
    const formattedData = {
      meta: {
        metatitle: publicationNewsLetter.metaTitle,
        metadescription: publicationNewsLetter.metaDescription,
        metakeyword: publicationNewsLetter.metaKeyword,
      },
      web: {
        desk: {
          title: publicationNewsLetter.web.desk.title[language],
          description: publicationNewsLetter.web.desk.description[language],
          fulldescription:
            publicationNewsLetter.web.desk.fulldescription[language],
          configCardDescription:
            publicationNewsLetter.web.desk.configCardDescription[language],
        },
        mob: {
          title: publicationNewsLetter.web.mob.title[language],
          description: publicationNewsLetter.web.mob.description[language],
          fulldescription:
            publicationNewsLetter.web.mob.fulldescription[language],
          configCardDescription:
            publicationNewsLetter.web.mob.configCardDescription[language],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          thumbnailImage,
          advertisement_image,
        },
        links: publicationNewsLetter.web.advertisement_link,
      },
      app: {
        title: publicationNewsLetter.app.title[language],
        description: publicationNewsLetter.app.description[language],
        images: {
          appBannerImage,
          appThumbnailImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message: "Publication Config NewsLetter Data is Fetched Successfully",
      data: formattedData, // Simplified structure returned
    });
  }
);

module.exports = {
  createOrUpdatePublicationNewsLetterConfig,
  getPublicationNewsLetterConfig,
  getPublicationNewsLetterConfigForUser,
};
