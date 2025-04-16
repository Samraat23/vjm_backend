const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PublicationJeevanSanchetnaConfig = require("../../../models/configPages/publication/jeevanSanchetna");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createOrUpdatePublicationJeevanSanchetnaConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword,customCode, web, app } = req.body;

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

    let seoImgURL;
    if (req.files) {
      const { seoImage } = req.files;
      if (seoImage) seoImgURL = seoImage[0]?.key;
    }

    const publicationJeevanSanchetnaConfig =
      await PublicationJeevanSanchetnaConfig.findOneAndUpdate(
        {},
        {
          $set: {
            metaTitle,
            metaDescription,
            metaKeyword,
            customCode,
            seoImage:seoImgURL,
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

    if (publicationJeevanSanchetna.seoImage) {
      publicationJeevanSanchetna.seoImage = await getFullS3Url(publicationJeevanSanchetna.seoImage);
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

    const getLangValue = (obj) => {
      if (!obj) return "";
      return obj[language] || obj["en"] || "";
    };

    // Image URLs
    const deskBannerImage = publicationJeevanSanchetna.web?.web_images
      ?.desk_banner_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.web.web_images.desk_banner_image
        )
      : null;

    const mobBannerImage = publicationJeevanSanchetna.web?.web_images
      ?.mob_banner_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.web.web_images.mob_banner_image
        )
      : null;

    const thumbnailImage = publicationJeevanSanchetna.web?.web_images
      ?.thumbnail_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.web.web_images.thumbnail_image
        )
      : null;

    const advertisement_image = publicationJeevanSanchetna.web?.web_images
      ?.advertisement_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.web.web_images.advertisement_image
        )
      : null;

    const appBannerImage = publicationJeevanSanchetna.app?.app_images
      ?.app_banner_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.app.app_images.app_banner_image
        )
      : null;

    const appThumbnailImage = publicationJeevanSanchetna.app?.app_images
      ?.app_thumbnail_image
      ? await getFullS3Url(
          publicationJeevanSanchetna.app.app_images.app_thumbnail_image
        )
      : null;

      const seoImage = publicationJeevanSanchetna.seoImage
            ? await getFullS3Url(publicationJeevanSanchetna.seoImage)
            : null;

    const formattedData = {
      meta: {
        metatitle: publicationJeevanSanchetna.metaTitle || "",
        metadescription: publicationJeevanSanchetna.metaDescription || "",
        metakeyword: publicationJeevanSanchetna.metaKeyword || "",
        customCode: publicationJeevanSanchetna.customCode || "",
        seoImage: seoImage,
      },
      web: {
        desk: {
          title: getLangValue(publicationJeevanSanchetna.web?.desk?.title),
          description: getLangValue(
            publicationJeevanSanchetna.web?.desk?.description
          ),
          fulldescription: getLangValue(
            publicationJeevanSanchetna.web?.desk?.fulldescription
          ),
          configCardDescription: getLangValue(
            publicationJeevanSanchetna.web?.desk?.configCardDescription
          ),
        },
        mob: {
          title: getLangValue(publicationJeevanSanchetna.web?.mob?.title),
          description: getLangValue(
            publicationJeevanSanchetna.web?.mob?.description
          ),
          fulldescription: getLangValue(
            publicationJeevanSanchetna.web?.mob?.fulldescription
          ),
          configCardDescription: getLangValue(
            publicationJeevanSanchetna.web?.mob?.configCardDescription
          ),
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          thumbnailImage,
          advertisement_image,
        },
        contactUs: {
          shortDescription: getLangValue(
            publicationJeevanSanchetna.web?.contactUs?.shortDescription
          ),
          address: getLangValue(
            publicationJeevanSanchetna.web?.contactUs?.address
          ),
          contact: publicationJeevanSanchetna.web?.contactUs?.contact || "",
          eMail: publicationJeevanSanchetna.web?.contactUs?.eMail || "",
        },
        links: publicationJeevanSanchetna.web?.advertisement_link || [],
      },
      app: {
        title: getLangValue(publicationJeevanSanchetna.app?.title),
        description: getLangValue(publicationJeevanSanchetna.app?.description),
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
      data: formattedData,
    });
  }
);

module.exports = {
  createOrUpdatePublicationJeevanSanchetnaConfig,
  getPublicationJeevanSanchetnaConfig,
  getPublicationJeevanSanchetnaConfigForUser,
};
