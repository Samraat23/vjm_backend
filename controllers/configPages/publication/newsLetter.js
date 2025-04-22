const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const PublicationNewsLetterConfig = require("@models/configPages/publication/newsLetter");
const { cleanS3Path } = require("@utils/configUtils/cleanPathURL");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

const createOrUpdatePublicationNewsLetterConfig = catchAsyncErrors(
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

    const publicationNewsLetterConfig =
      await PublicationNewsLetterConfig.findOneAndUpdate(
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

    if (publicationNewsLetter.seoImage) {
      publicationNewsLetter.seoImage = await getFullS3Url(
        publicationNewsLetter.seoImage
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
    const fallbackLang = "en";

    const publicationNewsLetter = await PublicationNewsLetterConfig.findOne({});
    if (!publicationNewsLetter) {
      return next(
        new ErrorHandler(
          "NO Publication NewsLetter Config is Found or Fetched",
          404
        )
      );
    }

    // Format image URLs safely
    const deskBannerImage = publicationNewsLetter.web?.web_images
      ?.desk_banner_image
      ? await getFullS3Url(
          publicationNewsLetter.web.web_images.desk_banner_image
        )
      : null;
    const mobBannerImage = publicationNewsLetter.web?.web_images
      ?.mob_banner_image
      ? await getFullS3Url(
          publicationNewsLetter.web.web_images.mob_banner_image
        )
      : null;
    const thumbnailImage = publicationNewsLetter.web?.web_images
      ?.thumbnail_image
      ? await getFullS3Url(publicationNewsLetter.web.web_images.thumbnail_image)
      : null;
    const advertisement_image = publicationNewsLetter.web?.web_images
      ?.advertisement_image
      ? await getFullS3Url(
          publicationNewsLetter.web.web_images.advertisement_image
        )
      : null;

    const appBannerImage = publicationNewsLetter.app?.app_images
      ?.app_banner_image
      ? await getFullS3Url(
          publicationNewsLetter.app.app_images.app_banner_image
        )
      : null;
    const appThumbnailImage = publicationNewsLetter.app?.app_images
      ?.app_thumbnail_image
      ? await getFullS3Url(
          publicationNewsLetter.app.app_images.app_thumbnail_image
        )
      : null;

    const seoImage = publicationNewsLetter.seoImage
      ? await getFullS3Url(publicationNewsLetter.seoImage)
      : null;

    // Return safely formatted structure
    const formattedData = {
      metaTitle: publicationNewsLetter.metaTitle || "",
      metaDescription: publicationNewsLetter.metaDescription || "",
      metaKeyword: publicationNewsLetter.metaKeyword || "",
      customCode: publicationNewsLetter.customCode || "",
      seoImage: seoImage,

      web: {
        desk: {
          title:
            publicationNewsLetter.web?.desk?.title?.[language] ||
            publicationNewsLetter.web?.desk?.title?.[fallbackLang] ||
            "",
          description:
            publicationNewsLetter.web?.desk?.description?.[language] ||
            publicationNewsLetter.web?.desk?.description?.[fallbackLang] ||
            "",
          fulldescription:
            publicationNewsLetter.web?.desk?.fulldescription?.[language] ||
            publicationNewsLetter.web?.desk?.fulldescription?.[fallbackLang] ||
            "",
          configCardDescription:
            publicationNewsLetter.web?.desk?.configCardDescription?.[
              language
            ] ||
            publicationNewsLetter.web?.desk?.configCardDescription?.[
              fallbackLang
            ] ||
            "",
        },
        mob: {
          title:
            publicationNewsLetter.web?.mob?.title?.[language] ||
            publicationNewsLetter.web?.mob?.title?.[fallbackLang] ||
            "",
          description:
            publicationNewsLetter.web?.mob?.description?.[language] ||
            publicationNewsLetter.web?.mob?.description?.[fallbackLang] ||
            "",
          fulldescription:
            publicationNewsLetter.web?.mob?.fulldescription?.[language] ||
            publicationNewsLetter.web?.mob?.fulldescription?.[fallbackLang] ||
            "",
          configCardDescription:
            publicationNewsLetter.web?.mob?.configCardDescription?.[language] ||
            publicationNewsLetter.web?.mob?.configCardDescription?.[
              fallbackLang
            ] ||
            "",
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          thumbnailImage,
          advertisement_image,
        },
        links: publicationNewsLetter.web?.advertisement_link || null,
      },
      app: {
        title:
          publicationNewsLetter.app?.title?.[language] ||
          publicationNewsLetter.app?.title?.[fallbackLang] ||
          "",
        description:
          publicationNewsLetter.app?.description?.[language] ||
          publicationNewsLetter.app?.description?.[fallbackLang] ||
          "",
        images: {
          appBannerImage,
          appThumbnailImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message: "Publication Config NewsLetter Data is Fetched Successfully",
      data: formattedData,
    });
  }
);

module.exports = {
  createOrUpdatePublicationNewsLetterConfig,
  getPublicationNewsLetterConfig,
  getPublicationNewsLetterConfigForUser,
};
