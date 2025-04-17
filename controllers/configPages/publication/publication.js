const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PublicationPageConfig = require("../../../models/configPages/publication/publication");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createOrUpdatePublicationPageConfig = catchAsyncErrors(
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
      card1_image: cleanS3Path(web?.web_images?.card1_image),
      card2_image: cleanS3Path(web?.web_images?.card2_image),
      card3_image: cleanS3Path(web?.web_images?.card3_image),
      maharaj_ji_image: cleanS3Path(web?.web_images?.maharaj_ji_image),
      advertisement_image: cleanS3Path(web?.web_images?.advertisement_image),
    };

    const cleanedAppImage = {
      app_banner_image: cleanS3Path(app?.app_images?.app_banner_image),
    };

    let seoImgURL;
    if (req.files) {
      const { seoImage } = req.files;
      if (seoImage) seoImgURL = seoImage[0]?.key;
    }

    const publicationPageConfig = await PublicationPageConfig.findOneAndUpdate(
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
            },
            section1: {
              card1: {
                title: web?.section1?.card1?.title,
                shortDescription: web?.section1?.card1?.shortDescription,
              },
              card2: {
                title: web?.section1?.card2?.title,
                shortDescription: web?.section1?.card2?.shortDescription,
              },
              card3: {
                title: web?.section1?.card3?.title,
                shortDescription: web?.section1?.card3?.shortDescription,
              },
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
            },
            section2: {
              title: web?.section2?.title,
              shortDescription: web?.section2?.shortDescription,
              ourBookDescription: web?.section2?.ourBookDescription,
            },
            section3: {
              title: web?.section3?.title,
              shortDescription: web?.section3?.shortDescription,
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
      message: "Publication Page Configuration Updated Successfully",
      data: publicationPageConfig,
    });
  }
);

const getPublicationPageConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const publicationPage = await PublicationPageConfig.findOne({});
  if (!publicationPage) {
    return res.status(200).json({
      success: false,
      message: "No Publication Page Config is Found or Fetched",
      data: {},
    });
  }

  if (publicationPage.web.web_images) {
    if (publicationPage.web.web_images.desk_banner_image) {
      publicationPage.web.web_images.desk_banner_image = await getFullS3Url(
        publicationPage.web.web_images.desk_banner_image
      );
    }
    if (publicationPage.web.web_images.mob_banner_image) {
      publicationPage.web.web_images.mob_banner_image = await getFullS3Url(
        publicationPage.web.web_images.mob_banner_image
      );
    }
    if (publicationPage.web.web_images.card1_image) {
      publicationPage.web.web_images.card1_image = await getFullS3Url(
        publicationPage.web.web_images.card1_image
      );
    }
    if (publicationPage.web.web_images.card2_image) {
      publicationPage.web.web_images.card2_image = await getFullS3Url(
        publicationPage.web.web_images.card2_image
      );
    }
    if (publicationPage.web.web_images.card3_image) {
      publicationPage.web.web_images.card3_image = await getFullS3Url(
        publicationPage.web.web_images.card3_image
      );
    }
    if (publicationPage.web.web_images.maharaj_ji_image) {
      publicationPage.web.web_images.maharaj_ji_image = await getFullS3Url(
        publicationPage.web.web_images.maharaj_ji_image
      );
    }
    if (publicationPage.web.web_images.advertisement_image) {
      publicationPage.web.web_images.advertisement_image = await getFullS3Url(
        publicationPage.web.web_images.advertisement_image
      );
    }
  }

  if (publicationPage.app.app_images.app_banner_image) {
    publicationPage.app.app_images.app_banner_image = await getFullS3Url(
      publicationPage.app.app_images.app_banner_image
    );
  }

  if (publicationPage.seoImage) {
    publicationPage.seoImage = await getFullS3Url(publicationPage.seoImage);
            }

  res.status(200).json({
    success: true,
    message: "Publication Config Page Data is Fetched Successfully",
    publicationPageData: publicationPage,
  });
});

const getPublicationPageConfigForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";
    const publicationPage = await PublicationPageConfig.findOne({});
    if (!publicationPage) {
      return next(
        new ErrorHandler("NO Publication Page Config is Found or Fetched", 404)
      );
    }
    // Format image URLs
    const deskBannerImage = publicationPage.web.web_images?.desk_banner_image
      ? await getFullS3Url(publicationPage.web.web_images.desk_banner_image)
      : null;

    const mobBannerImage = publicationPage.web.web_images?.mob_banner_image
      ? await getFullS3Url(publicationPage.web.web_images.mob_banner_image)
      : null;

    const cardImage1 = publicationPage.web.web_images?.card1_image
      ? await getFullS3Url(publicationPage.web.web_images.card1_image)
      : null;

    const cardImage2 = publicationPage.web.web_images?.card2_image
      ? await getFullS3Url(publicationPage.web.web_images.card2_image)
      : null;

    const cardImage3 = publicationPage.web.web_images?.card3_image
      ? await getFullS3Url(publicationPage.web.web_images.card3_image)
      : null;

    let advertisement_image = "";
    let advertisement_link = "";

    if (publicationPage.web.advertisement_status) {
      advertisement_image = publicationPage.web.web_images?.advertisement_image
        ? await getFullS3Url(
            publicationPage.web?.web_images?.advertisement_image
          )
        : null;

      advertisement_link = publicationPage.web?.advertisement_link || "";
    }

    const maharajJiImage = publicationPage.web.web_images?.maharaj_ji_image
      ? await getFullS3Url(publicationPage.web.web_images.maharaj_ji_image)
      : null;

    const appBannerImage = publicationPage.app.app_images?.app_banner_image
      ? await getFullS3Url(publicationPage.app.app_images.app_banner_image)
      : null;

       const seoImage = publicationPage.seoImage
                  ? await getFullS3Url(publicationPage.seoImage)
                  : null;

    // Format the response with dynamic language selection
    const formattedData = {
      meta: {
        title: publicationPage.metaTitle,
        description: publicationPage.metaDescription,
        keyword: publicationPage.metaKeyword,
        customCode: publicationPage.customCode || "",
        seoImage: seoImage,
      },
      web: {
        desk: {
          title: publicationPage.web.desk.title?.[language],
          description: publicationPage.web.desk.description?.[language],
        },
        mob: {
          title: publicationPage.web.mob.title?.[language],
          description: publicationPage.web.mob.description?.[language],
        },
        section1: {
          card1: {
            title: publicationPage.web.section1?.card1?.title?.[language],
            shortDescription:
              publicationPage.web.section1?.card1?.shortDescription?.[language],
          },
          card2: {
            title: publicationPage.web.section1?.card2?.title?.[language],
            shortDescription:
              publicationPage.web.section1?.card2?.shortDescription?.[language],
          },
          card3: {
            title: publicationPage.web.section1?.card3?.title?.[language],
            shortDescription:
              publicationPage.web.section1?.card3?.shortDescription?.[language],
          },
        },
        section2: {
          title: publicationPage.web.section2.title?.[language],
          description:
            publicationPage.web.section2.shortDescription?.[language],
          ourBookDescription:
            publicationPage.web.section2.ourBookDescription?.[language],
        },
        section3: {
          title: publicationPage.web.section3.title?.[language],
          description:
            publicationPage.web.section3.shortDescription?.[language],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          card1_image: cardImage1,
          card2_image: cardImage2,
          card3_image: cardImage3,
          maharaj_ji_image: maharajJiImage,
          ...(advertisement_image && { advertisement_image }),
        },
        ...(advertisement_link && { links: advertisement_link }),
      },
      app: {
        title: publicationPage.app.title?.[language],
        description: publicationPage.app.description?.[language],
        images: {
          appBannerImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message: "Publication Config Page Data is Fetched Successfully",
      data: formattedData,
    });
  }
);

module.exports = {
  createOrUpdatePublicationPageConfig,
  getPublicationPageConfig,
  getPublicationPageConfigForUser,
};
