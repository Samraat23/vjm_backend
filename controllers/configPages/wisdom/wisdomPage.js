const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const WisdomPageConfig = require("@models/configPages/wisdom/wisdomPage");
const { cleanS3Path } = require("@utils/configUtils/cleanPathURL");
const { getFullS3Url } = require("@utils/generateS3FullURL");

const createOrUpdateWisdomPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, customCode, web, app } =
      req.body;

    console.log("req bosy data is coming", req.body);

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const cleanedWebImages = {
      desk_banner_image: cleanS3Path(web?.web_images?.desk_banner_image),
      mob_banner_image: cleanS3Path(web?.web_images?.mob_banner_image),
      advertisement_image: cleanS3Path(web?.web_images?.advertisement_image),
    };

    let seoImgURL;
    if (req.files) {
      const { seoImage } = req.files;
      if (seoImage) seoImgURL = seoImage[0]?.key;
    }

    // Handle mainTopSection thumbnail cleaning
    if (app?.mainTopSection?.thumbnailImage) {
      app.mainTopSection.thumbnailImage = cleanS3Path(
        app.mainTopSection.thumbnailImage
      );
    }

    if (
      app?.wantToExploreSection &&
      typeof app?.wantToExploreSection === "object"
    ) {
      app.wantToExploreSection = Object.values(app.wantToExploreSection);
    }

    // Handle wantToExploreSection properly
    const cleanedWantToExploreSection = Array.isArray(app?.wantToExploreSection)
      ? app.wantToExploreSection.map((item) => ({
          thumbnailImage: item?.thumbnailImage
            ? cleanS3Path(item.thumbnailImage)
            : null,
          sequence: item?.sequence,
          contentType: item?.contentType,
          sort: item?.sort,
          category: item?.category,
        }))
      : [];

    // Sort wantToExploreSection based on sequence
    cleanedWantToExploreSection.sort((a, b) => a.sequence - b.sequence);

    // Handle bookSection thumbnail cleaning
    if (app?.bookSection?.thumbnailImage) {
      app.bookSection.thumbnailImage = cleanS3Path(
        app.bookSection.thumbnailImage
      );
    }

    // Handle quoteSection thumbnail cleaning
    if (app?.quoteSection?.thumbnailImage) {
      app.quoteSection.thumbnailImage = cleanS3Path(
        app.quoteSection.thumbnailImage
      );
    }

    const wisdomPageConfig = await WisdomPageConfig.findOneAndUpdate(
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
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
            },
            bannerStatus: web?.bannerStatus,
          },
          app: {
            mainTopSection: {
              thumbnailImage: app?.mainTopSection?.thumbnailImage ?? null,
              videoLink: app?.mainTopSection?.videoLink,
              title: app?.mainTopSection?.title,
            },
            wantToExploreSection: cleanedWantToExploreSection,
            bookSection: {
              thumbnailImage: app?.bookSection?.thumbnailImage ?? null,
              title: app?.bookSection?.title,
            },
            quoteSection: {
              thumbnailImage: app?.quoteSection?.thumbnailImage ?? null,
              title: app?.quoteSection?.title,
            },
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Wisdom Page Configuration Updated Successfully",
      data: wisdomPageConfig,
    });
  }
);

const getWisdomPageConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  // 👉 Populate wantToExploreSection.category
  const wisdomPage = await WisdomPageConfig.findOne({}).lean().populate({
    path: "app.wantToExploreSection.category",
    model: "WisdomCategory",
    select: "name _id", // Select only fields you need (adjust if needed)
  });

  if (!wisdomPage) {
    return next(
      new ErrorHandler("NO Wisdom Page Config is Found or Fetched", 404)
    );
  }

  // 👉 Now process images
  if (wisdomPage.web?.web_images) {
    if (wisdomPage.web.web_images.desk_banner_image) {
      wisdomPage.web.web_images.desk_banner_image = await getFullS3Url(
        wisdomPage.web.web_images.desk_banner_image
      );
    }
    if (wisdomPage.web.web_images.mob_banner_image) {
      wisdomPage.web.web_images.mob_banner_image = await getFullS3Url(
        wisdomPage.web.web_images.mob_banner_image
      );
    }
    if (wisdomPage.web.web_images.advertisement_image) {
      wisdomPage.web.web_images.advertisement_image = await getFullS3Url(
        wisdomPage.web.web_images.advertisement_image
      );
    }
  }

  if (wisdomPage.app?.mainTopSection?.thumbnailImage) {
    wisdomPage.app.mainTopSection.thumbnailImage = await getFullS3Url(
      wisdomPage.app.mainTopSection.thumbnailImage
    );
  }

  if (wisdomPage.app?.bookSection?.thumbnailImage) {
    wisdomPage.app.bookSection.thumbnailImage = await getFullS3Url(
      wisdomPage.app.bookSection.thumbnailImage
    );
  }

  if (wisdomPage.app?.quoteSection?.thumbnailImage) {
    wisdomPage.app.quoteSection.thumbnailImage = await getFullS3Url(
      wisdomPage.app.quoteSection.thumbnailImage
    );
  }

  if (Array.isArray(wisdomPage.app?.wantToExploreSection)) {
    wisdomPage.app.wantToExploreSection = await Promise.all(
      wisdomPage.app.wantToExploreSection.map(async (section) => {
        if (section.thumbnailImage) {
          section.thumbnailImage = await getFullS3Url(section.thumbnailImage);
        }
        return section;
      })
    );
  }

  if (wisdomPage.seoImage) {
    wisdomPage.seoImage = await getFullS3Url(wisdomPage.seoImage);
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Page Data is Fetched Successfully",
    wisdomPageData: wisdomPage,
  });
});

// const getWisdomPageConfigForUser = catchAsyncErrors(async (req, res, next) => {
//   const type = req.query.type || "web";
//   const url = process.env.SERVER_URL;
//   const language = req.query.selectedLanguage || "en";

//   const wisdomPage = await WisdomPageConfig.findOne({});
//   if (!wisdomPage) {
//     return next(
//       new ErrorHandler("NO Wisdom Page Config is Found or Fetched", 404)
//     );
//   }

//   const deskBannerImage = wisdomPage.web.web_images?.desk_banner_image
//     ? await getFullS3Url(wisdomPage.web.web_images.desk_banner_image)
//     : null;

//   const mobBannerImage = wisdomPage.web.web_images?.mob_banner_image
//     ? await getFullS3Url(wisdomPage.web.web_images.mob_banner_image)
//     : null;

//   let advertisement_image = "";
//   let advertisement_link = "";

//   if (wisdomPage.web.advertisement_status) {
//     advertisement_image = wisdomPage.web.web_images?.advertisement_image
//       ? await getFullS3Url(wisdomPage.web?.web_images?.advertisement_image)
//       : null;

//     advertisement_link = wisdomPage.web?.advertisement_link || "";
//   }

//   const appBannerImage = wisdomPage.app.app_images?.app_banner_image
//     ? await getFullS3Url(wisdomPage.app.app_images.app_banner_image)
//     : null;

//   const seoImageURL = wisdomPage.seoImage
//     ? await getFullS3Url(wisdomPage.seoImage)
//     : null;

//   // Format the response based on type
//   let formattedData = {};

//   if (type === "web") {
//     formattedData = {
//       meta: {
//         title: wisdomPage.metaTitle,
//         description: wisdomPage.metaDescription,
//         keyword: wisdomPage.metaKeyword,
//         customCode: wisdomPage.customCode,
//         seoImage: seoImageURL,
//       },
//       web: {
//         desk: {
//           title: wisdomPage.web.desk.title?.[language],
//           description: wisdomPage.web.desk.description?.[language],
//         },
//         mob: {
//           title: wisdomPage.web.mob.title?.[language],
//           description: wisdomPage.web.mob.description?.[language],
//         },
//         images: {
//           deskBannerImage,
//           mobBannerImage,
//           ...(advertisement_image && { advertisement_image }),
//         },
//         ...(advertisement_link && { links: advertisement_link }),
//         bannerStatus: wisdomPage?.web?.bannerStatus,
//       },
//     };
//   } else if (type === "app") {
//     formattedData = {
//       meta: {
//         title: wisdomPage.metaTitle,
//         description: wisdomPage.metaDescription,
//         keyword: wisdomPage.metaKeyword,
//       },
//       app: {
//         title: wisdomPage.app.title?.[language],
//         description: wisdomPage.app.description?.[language],
//         images: {
//           appBannerImage,
//         },
//       },
//     };
//   }

//   res.status(200).json({
//     success: true,
//     message: "Wisdom Config Page Data is Fetched Successfully",
//     data: formattedData,
//   });
// });

const getWisdomPageConfigForUser = catchAsyncErrors(async (req, res, next) => {
  const type = req.query.type || "web";
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en";

  const wisdomPage = await WisdomPageConfig.findOne({});
  if (!wisdomPage) {
    return next(
      new ErrorHandler("NO Wisdom Page Config is Found or Fetched", 404)
    );
  }

  // WEB Section Images
  const deskBannerImage = wisdomPage.web.web_images?.desk_banner_image
    ? await getFullS3Url(wisdomPage.web.web_images.desk_banner_image)
    : null;

  const mobBannerImage = wisdomPage.web.web_images?.mob_banner_image
    ? await getFullS3Url(wisdomPage.web.web_images.mob_banner_image)
    : null;

  let advertisement_image = "";
  let advertisement_link = "";

  if (wisdomPage.web.advertisement_status) {
    advertisement_image = wisdomPage.web.web_images?.advertisement_image
      ? await getFullS3Url(wisdomPage.web?.web_images?.advertisement_image)
      : null;

    advertisement_link = wisdomPage.web?.advertisement_link || "";
  }

  // APP Section Images
  const mainTopThumbnail = wisdomPage.app?.mainTopSection?.thumbnailImage
    ? await getFullS3Url(wisdomPage.app.mainTopSection.thumbnailImage)
    : null;

  const bookThumbnail = wisdomPage.app?.bookSection?.thumbnailImage
    ? await getFullS3Url(wisdomPage.app.bookSection.thumbnailImage)
    : null;

  const quoteThumbnail = wisdomPage.app?.quoteSection?.thumbnailImage
    ? await getFullS3Url(wisdomPage.app.quoteSection.thumbnailImage)
    : null;

  const wantToExploreSection = Array.isArray(
    wisdomPage.app?.wantToExploreSection
  )
    ? await Promise.all(
        wisdomPage.app.wantToExploreSection.map(async (section) => {
          if (section.thumbnailImage) {
            section.thumbnailImage = await getFullS3Url(section.thumbnailImage);
          }
          return section;
        })
      )
    : [];

  const seoImageURL = wisdomPage.seoImage
    ? await getFullS3Url(wisdomPage.seoImage)
    : null;

  // Response Structure
  let formattedData = {};

  if (type === "web") {
    formattedData = {
      meta: {
        title: wisdomPage.metaTitle,
        description: wisdomPage.metaDescription,
        keyword: wisdomPage.metaKeyword,
        customCode: wisdomPage.customCode,
        seoImage: seoImageURL,
      },
      web: {
        desk: {
          title: wisdomPage.web.desk.title?.[language],
          description: wisdomPage.web.desk.description?.[language],
        },
        mob: {
          title: wisdomPage.web.mob.title?.[language],
          description: wisdomPage.web.mob.description?.[language],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          ...(advertisement_image && { advertisement_image }),
        },
        ...(advertisement_link && { links: advertisement_link }),
        bannerStatus: wisdomPage?.web?.bannerStatus,
      },
    };
  } else if (type === "app") {
    formattedData = {
      meta: {
        title: wisdomPage.metaTitle,
        description: wisdomPage.metaDescription,
        keyword: wisdomPage.metaKeyword,
      },
      app: {
        mainTopSection: {
          thumbnailImage: mainTopThumbnail,
          videoLink: wisdomPage.app.mainTopSection?.videoLink,
          title: wisdomPage.app.mainTopSection?.title?.[language],
        },
        wantToExploreSection,
        bookSection: {
          thumbnailImage: bookThumbnail,
          title: wisdomPage.app.bookSection?.title?.[language],
        },
        quoteSection: {
          thumbnailImage: quoteThumbnail,
          title: wisdomPage.app.quoteSection?.title?.[language],
        },
      },
    };
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Page Data is Fetched Successfully",
    data: formattedData,
  });
});

module.exports = {
  createOrUpdateWisdomPageConfig,
  getWisdomPageConfig,
  getWisdomPageConfigForUser,
};
