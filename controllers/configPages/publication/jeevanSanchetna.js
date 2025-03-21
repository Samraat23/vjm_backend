const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PublicationJeevanSanchetnaConfig = require("../../../models/configPages/publication/jeevanSanchetna");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createOrUpdatePublicationJeevanSanchetnaConfig = catchAsyncErrors(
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

    const publicationJeevanSanchetnaConfig =
      await PublicationJeevanSanchetnaConfig.findOneAndUpdate(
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
              contactUs: {
                shortDescription: web?.contactUs?.shortDescription,
                address: web?.contactUs?.address,
                contact: web?.contactUs?.contact,
                eMail: web?.contactUs?.eMail,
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
      message: "Publication JeevanSanchetna Configuration Updated Successfully",
      data: publicationJeevanSanchetnaConfig,
    });
  }
);

const getPublicationJeevanSanchetnaConfig = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;

    // language : 'en' or 'hi'
    const publicationJeevanSanchetna =
      await PublicationJeevanSanchetnaConfig.findOne({});
    if (!publicationJeevanSanchetna) {
      return res.status(200).json({
        success: false,
        message: "NO Publication JeevanSanchetna Config is Found or Fetched",
        data: {},
      });
    }

    if (publicationJeevanSanchetna.web.web_images) {
      if (publicationJeevanSanchetna.web.web_images.desk_banner_image) {
        publicationJeevanSanchetna.web.web_images.desk_banner_image =
          await getFullS3Url(
            publicationJeevanSanchetna.web.web_images.desk_banner_image
          );
      }
      if (publicationJeevanSanchetna.web.web_images.mob_banner_image) {
        publicationJeevanSanchetna.web.web_images.mob_banner_image =
          await getFullS3Url(
            publicationJeevanSanchetna.web.web_images.mob_banner_image
          );
      }
      if (publicationJeevanSanchetna.web.web_images.thumbnail_image) {
        publicationJeevanSanchetna.web.web_images.thumbnail_image =
          await getFullS3Url(
            publicationJeevanSanchetna.web.web_images.thumbnail_image
          );
      }
      if (publicationJeevanSanchetna.web.web_images.advertisement_image) {
        publicationJeevanSanchetna.web.web_images.advertisement_image =
          await getFullS3Url(
            publicationJeevanSanchetna.web.web_images.advertisement_image
          );
      }
    }

    if (publicationJeevanSanchetna.app.app_images.app_banner_image) {
      publicationJeevanSanchetna.app.app_images.app_banner_image =
        await getFullS3Url(
          publicationJeevanSanchetna.app.app_images.app_banner_image
        );
    }
    if (publicationJeevanSanchetna.app.app_images.app_thumbnail_image) {
      publicationJeevanSanchetna.app.app_images.app_thumbnail_image =
        await getFullS3Url(
          publicationJeevanSanchetna.app.app_images.app_thumbnail_image
        );
    }

    res.status(200).json({
      success: true,
      message:
        "Publication Config JeevanSanchetna Data is Fetched Successfully",
      data: publicationJeevanSanchetna,
    });
  }
);

// For User End
const getPublicationJeevanSanchetnaConfigForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";
    const publicationJeevanSanchetna =
      await PublicationJeevanSanchetnaConfig.findOne({});
    if (!publicationJeevanSanchetna) {
      return next(
        new ErrorHandler(
          "NO Publication JeevanSanchetna Config is Found or Fetched",
          404
        )
      );
    }

    // Format image URLs
    const deskBannerImage = publicationJeevanSanchetna.web.web_images
      ?.desk_banner_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.web.web_images.desk_banner_image
        )
      : null;
    const mobBannerImage = publicationJeevanSanchetna.web.web_images
      ?.mob_banner_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.web.web_images.mob_banner_image
        )
      : null;
    const thumbnailImage = publicationJeevanSanchetna.web.web_images
      ?.thumbnail_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.web.web_images.thumbnail_image
        )
      : null;
    const advertisement_image = publicationJeevanSanchetna.web.web_images
      ?.advertisement_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.web.web_images.advertisement_image
        )
      : null;

    const appBannerImage = publicationJeevanSanchetna.app.app_images
      ?.app_banner_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.app.app_images.app_banner_image
        )
      : null;
    const appThumbnailImage = publicationJeevanSanchetna.app.app_images
      ?.app_thumbnail_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.app.app_images.app_thumbnail_image
        )
      : null;

    // Return simplified data structure with both desk and mob in web
    const formattedData = {
      meta: {
        metatitle: publicationJeevanSanchetna.metaTitle,
        metadescription: publicationJeevanSanchetna.metaDescription,
        metakeyword: publicationJeevanSanchetna.metaKeyword,
      },
      web: {
        desk: {
          title: publicationJeevanSanchetna.web.desk.title[language],
          description:
            publicationJeevanSanchetna.web.desk.description[language],
          fulldescription:
            publicationJeevanSanchetna.web.desk.fulldescription[language],
          configCardDescription:
            publicationJeevanSanchetna.web.desk.configCardDescription[language],
        },
        mob: {
          title: publicationJeevanSanchetna.web.mob.title[language],
          description: publicationJeevanSanchetna.web.mob.description[language],
          fulldescription:
            publicationJeevanSanchetna.web.mob.fulldescription[language],
          configCardDescription:
            publicationJeevanSanchetna.web.mob.configCardDescription[language],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          thumbnailImage,
          advertisement_image,
        },
        contactUs: {
          shortDescription:
            publicationJeevanSanchetna.web.contactUs.shortDescription[language],
          address: publicationJeevanSanchetna.web.contactUs.address[language],
          contact: publicationJeevanSanchetna.web.contactUs.contact,
          eMail: publicationJeevanSanchetna.web.contactUs.eMail,
        },
        links: publicationJeevanSanchetna.web.advertisement_link,
      },
      app: {
        title: publicationJeevanSanchetna.app.title[language],
        description: publicationJeevanSanchetna.app.description[language],
        images: {
          appBannerImage,
          appThumbnailImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message:
        "Publication Config JeevanSanchetna Data is Fetched Successfully",
      data: formattedData, // Simplified structure returned
    });
  }
);

module.exports = {
  createOrUpdatePublicationJeevanSanchetnaConfig,
  getPublicationJeevanSanchetnaConfig,
  getPublicationJeevanSanchetnaConfigForUser,
};
