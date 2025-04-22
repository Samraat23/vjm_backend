const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const PublicationSpiritualConfig = require("@models/configPages/publication/spiritual");
const { cleanS3Path } = require("@utils/configUtils/cleanPathURL");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

const createOrUpdatePublicationSpiritualConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, customCode, web, app } =
      req.body;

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

    const publicationSpiritualConfig =
      await PublicationSpiritualConfig.findOneAndUpdate(
        {},
        {
          $set: {
            metaTitle,
            metaDescription,
            metaKeyword,
            customCode,
            seoImage: seoImgURL,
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

    if (publicationSpiritual.seoImage) {
      publicationSpiritual.seoImage = await getFullS3Url(
        publicationSpiritual.seoImage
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

    // Debug log to see structure
    console.log(
      "publicationSpiritual fetched:",
      JSON.stringify(publicationSpiritual, null, 2)
    );

    const getLangValue = (obj) => {
      if (!obj) return "";
      return obj[language] || obj["en"] || ""; // fallback to 'en' or empty
    };

    const deskBannerImage = publicationSpiritual.web?.web_images
      ?.desk_banner_image
      ? await getFullS3Url(
          publicationSpiritual.web.web_images.desk_banner_image
        )
      : null;
    const mobBannerImage = publicationSpiritual.web?.web_images
      ?.mob_banner_image
      ? await getFullS3Url(publicationSpiritual.web.web_images.mob_banner_image)
      : null;
    const thumbnailImage = publicationSpiritual.web?.web_images?.thumbnail_image
      ? await getFullS3Url(publicationSpiritual.web.web_images.thumbnail_image)
      : null;
    const advertisement_image = publicationSpiritual.web?.web_images
      ?.advertisement_image
      ? await getFullS3Url(
          publicationSpiritual.web.web_images.advertisement_image
        )
      : null;

    const appBannerImage = publicationSpiritual.app?.app_images
      ?.app_banner_image
      ? await getFullS3Url(publicationSpiritual.app.app_images.app_banner_image)
      : null;
    const appThumbnailImage = publicationSpiritual.app?.app_images
      ?.app_thumbnail_image
      ? await getFullS3Url(
          publicationSpiritual.app.app_images.app_thumbnail_image
        )
      : null;

    const seoImage = publicationSpiritual.seoImage
      ? await getFullS3Url(publicationSpiritual.seoImage)
      : null;
    const formattedData = {
      metaTitle: publicationSpiritual.metaTitle || "",
      metaDescription: publicationSpiritual.metaDescription || "",
      metaKeyword: publicationSpiritual.metaKeyword || "",
      customCode: publicationSpiritual.customCode || "",
      seoImage: seoImage,
      web: {
        desk: {
          title: getLangValue(publicationSpiritual.web?.desk?.title),
          description: getLangValue(
            publicationSpiritual.web?.desk?.description
          ),
          fulldescription: getLangValue(
            publicationSpiritual.web?.desk?.fulldescription
          ),
          otherDescription: getLangValue(
            publicationSpiritual.web?.desk?.otherDescription
          ),
          configCardDescription: getLangValue(
            publicationSpiritual.web?.desk?.configCardDescription
          ),
        },
        mob: {
          title: getLangValue(publicationSpiritual.web?.mob?.title),
          description: getLangValue(publicationSpiritual.web?.mob?.description),
          fulldescription: getLangValue(
            publicationSpiritual.web?.mob?.fulldescription
          ),
          otherDescription: getLangValue(
            publicationSpiritual.web?.mob?.otherDescription
          ),
          configCardDescription: getLangValue(
            publicationSpiritual.web?.mob?.configCardDescription
          ),
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          thumbnailImage,
          advertisement_image,
        },
        links: publicationSpiritual.web?.advertisement_link || [],
      },
      app: {
        title: getLangValue(publicationSpiritual.app?.title),
        description: getLangValue(publicationSpiritual.app?.description),
        images: {
          appBannerImage,
          appThumbnailImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message: "Publication Config Spiritual Data is Fetched Successfully",
      data: formattedData,
    });
  }
);

module.exports = {
  createOrUpdatePublicationSpiritualConfig,
  getPublicationSpiritualConfig,
  getPublicationSpiritualConfigForUser,
};
