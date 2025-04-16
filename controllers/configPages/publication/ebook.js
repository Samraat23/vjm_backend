const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PublicationEbookConfig = require("../../../models/configPages/publication/ebook");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createOrUpdatePublicationEbookConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, customCode, web, app } = req.body;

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

    const publicationEbookConfig =
      await PublicationEbookConfig.findOneAndUpdate(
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
      message: "Publication Ebook Configuration Updated Successfully",
      data: publicationEbookConfig,
    });
  }
);

const getPublicationEbookConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  // language : 'en' or 'hi'
  const publicationEbook = await PublicationEbookConfig.findOne({});
  if (!publicationEbook) {
    return res.status(200).json({
      success: false,
      message: "No Data is Found or Fetched",
      data: {},
    });
  }

  if (publicationEbook.web.web_images) {
    if (publicationEbook.web.web_images.desk_banner_image) {
      publicationEbook.web.web_images.desk_banner_image = await getFullS3Url(
        publicationEbook.web.web_images.desk_banner_image
      );
    }
    if (publicationEbook.web.web_images.mob_banner_image) {
      publicationEbook.web.web_images.mob_banner_image = await getFullS3Url(
        publicationEbook.web.web_images.mob_banner_image
      );
    }
    if (publicationEbook.web.web_images.thumbnail_image) {
      publicationEbook.web.web_images.thumbnail_image = await getFullS3Url(
        publicationEbook.web.web_images.thumbnail_image
      );
    }
    if (publicationEbook.web.web_images.advertisement_image) {
      publicationEbook.web.web_images.advertisement_image = await getFullS3Url(
        publicationEbook.web.web_images.advertisement_image
      );
    }
  }

  if (publicationEbook.app.app_images.app_banner_image) {
    publicationEbook.app.app_images.app_banner_image = await getFullS3Url(
      publicationEbook.app.app_images.app_banner_image
    );
  }
  if (publicationEbook.app.app_images.app_thumbnail_image) {
    publicationEbook.app.app_images.app_thumbnail_image = await getFullS3Url(
      publicationEbook.app.app_images.app_thumbnail_image
    );
  }

  if (publicationEbook.seoImage) {
    publicationEbook.seoImage = await getFullS3Url(publicationEbook.seoImage);
    }

  res.status(200).json({
    success: true,
    message: "Publication Config Ebook Data is Fetched Successfully",
    data: publicationEbook,
  });
});

// For User End
const getPublicationEbookConfigForUser = catchAsyncErrors(
  async (req, res, next) => {
    const language = req.query.selectedLanguage || "en";

    const publicationEbook = await PublicationEbookConfig.findOne({});
    if (!publicationEbook) {
      return next(
        new ErrorHandler("NO Publication Ebook Config is Found or Fetched", 404)
      );
    }

    // Helper to safely fetch multilingual content
    const getLangValue = (obj) => {
      if (!obj) return "";
      return obj[language] || obj["en"] || "";
    };

    // Format image URLs safely
    const deskBannerImage = publicationEbook.web?.web_images?.desk_banner_image
      ? await getFullS3Url(publicationEbook.web.web_images.desk_banner_image)
      : null;

    const mobBannerImage = publicationEbook.web?.web_images?.mob_banner_image
      ? await getFullS3Url(publicationEbook.web.web_images.mob_banner_image)
      : null;

    const thumbnailImage = publicationEbook.web?.web_images?.thumbnail_image
      ? await getFullS3Url(publicationEbook.web.web_images.thumbnail_image)
      : null;

    const advertisement_image = publicationEbook.web?.web_images
      ?.advertisement_image
      ? await getFullS3Url(publicationEbook.web.web_images.advertisement_image)
      : null;

    const appBannerImage = publicationEbook.app?.app_images?.app_banner_image
      ? await getFullS3Url(publicationEbook.app.app_images.app_banner_image)
      : null;

    const appThumbnailImage = publicationEbook.app?.app_images
      ?.app_thumbnail_image
      ? await getFullS3Url(publicationEbook.app.app_images.app_thumbnail_image)
      : null;

      const seoImage = publicationEbook.seoImage
      ? await getFullS3Url(publicationEbook.seoImage)
      : null;

    // Return formatted data
    const formattedData = {
      meta: {
        metatitle: publicationEbook.metaTitle || "",
        metadescription: publicationEbook.metaDescription || "",
        metakeyword: publicationEbook.metaKeyword || "",
        customCode: publicationEbook.customCode || "",
        seoImage: seoImage,
      },
      web: {
        desk: {
          title: getLangValue(publicationEbook.web?.desk?.title),
          description: getLangValue(publicationEbook.web?.desk?.description),
          fulldescription: getLangValue(
            publicationEbook.web?.desk?.fulldescription
          ),
          otherDescription: getLangValue(
            publicationEbook.web?.desk?.otherDescription
          ),
          configCardDescription: getLangValue(
            publicationEbook.web?.desk?.configCardDescription
          ),
        },
        mob: {
          title: getLangValue(publicationEbook.web?.mob?.title),
          description: getLangValue(publicationEbook.web?.mob?.description),
          fulldescription: getLangValue(
            publicationEbook.web?.mob?.fulldescription
          ),
          otherDescription: getLangValue(
            publicationEbook.web?.mob?.otherDescription
          ),
          configCardDescription: getLangValue(
            publicationEbook.web?.mob?.configCardDescription
          ),
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          thumbnailImage,
          advertisement_image,
        },
        links: publicationEbook.web?.advertisement_link || [],
      },
      app: {
        title: getLangValue(publicationEbook.app?.title),
        description: getLangValue(publicationEbook.app?.description),
        images: {
          appBannerImage,
          appThumbnailImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message: "Publication Config Ebook Data is Fetched Successfully",
      data: formattedData,
    });
  }
);

module.exports = {
  createOrUpdatePublicationEbookConfig,
  getPublicationEbookConfig,
  getPublicationEbookConfigForUser,
};
