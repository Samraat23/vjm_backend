const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const WisdomPodcastPageConfig = require("../../../models/configPages/wisdom/wisdomPodcastPage");
const { cleanS3Path} = require("../../../utils/configUtils/cleanPathURL");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createOrUpdateWisdomPodcastPageConfig = catchAsyncErrors(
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

    const wisdomPodcastPageConfig =
      await WisdomPodcastPageConfig.findOneAndUpdate(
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
                fulldescription: web?.desk?.fulldescription
              },
              mob: {
                title: web?.mob?.title,
                description: web?.mob?.description,
                fulldescription: web?.mob?.fulldescription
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
      message: "Wisdom Podcast Page Configuration Updated Successfully",
      data: wisdomPodcastPageConfig,
    });
  }
);

const getWisdomPodcastPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;

    const wisdomPodcastPage = await WisdomPodcastPageConfig.findOne({});
    if (!wisdomPodcastPage) {
      return next(
        new ErrorHandler(
          "NO Wisdom Podcast Page Config is Found or Fetched",
          404
        )
      );
    }

    if (wisdomPodcastPage.web.web_images) {
      if (wisdomPodcastPage.web.web_images.desk_banner_image) {
        wisdomPodcastPage.web.web_images.desk_banner_image = await getFullS3Url(wisdomPodcastPage.web.web_images.desk_banner_image);
      }
      if (wisdomPodcastPage.web.web_images.mob_banner_image) {
        wisdomPodcastPage.web.web_images.mob_banner_image = await getFullS3Url(wisdomPodcastPage.web.web_images.mob_banner_image);
      }
      if (wisdomPodcastPage.web.web_images.advertisement_image) {
        wisdomPodcastPage.web.web_images.advertisement_image = await getFullS3Url(wisdomPodcastPage.web.web_images.advertisement_image);
      }
    }

    if (wisdomPodcastPage.app.app_images.app_banner_image) {
      wisdomPodcastPage.app.app_images.app_banner_image = await getFullS3Url(wisdomPodcastPage.app.app_images.app_banner_image);
    }

    if (wisdomPodcastPage.seoImage) {
      wisdomPodcastPage.seoImage = await getFullS3Url(wisdomPodcastPage.seoImage);
    }

    res.status(200).json({
      success: true,
      message: "Wisdom Podcast Config Page Data is Fetched Successfully",
      wisdomPodcastPageData: wisdomPodcastPage,
    });
  }
);

const getWisdomPodcastPageConfigForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const wisdomPodcastPage = await WisdomPodcastPageConfig.findOne({});
    if (!wisdomPodcastPage) {
      return next(
        new ErrorHandler(
          "NO Wisdom Podcast Page Config is Found or Fetched",
          404
        )
      );
    }

    // Format image URLs
    const deskBannerImage = wisdomPodcastPage.web.web_images?.desk_banner_image
      ? await getFullS3Url(wisdomPodcastPage.web.web_images.desk_banner_image)
      : null;
    const mobBannerImage = wisdomPodcastPage.web.web_images?.mob_banner_image
      ? await getFullS3Url(wisdomPodcastPage.web.web_images.mob_banner_image)
      : null;
    const appBannerImage = wisdomPodcastPage.app.app_images?.app_banner_image
      ? await getFullS3Url(wisdomPodcastPage.app.app_images.app_banner_image)
      : null;

      const seoImageUrl = wisdomPodcastPage.seoImage
      ? await getFullS3Url(wisdomPodcastPage.seoImage)
      : null;
    let advertisement_image = "";
    let advertisement_link = "";
  
    if (wisdomPodcastPage.web.advertisement_status){
      
      advertisement_image = wisdomPodcastPage.web.web_images?.advertisement_image
      ? await getFullS3Url(wisdomPodcastPage.web?.web_images?.advertisement_image)
      : null;
  
      advertisement_link = wisdomPodcastPage.web?.advertisement_link || "";
    }

    // Construct a simplified and selectedLanguage-specific response
    const formattedData = {
        metaTitle: wisdomPodcastPage.metaTitle,
        metaDescription: wisdomPodcastPage.metaDescription,
        metaKeyword: wisdomPodcastPage.metaKeyword,
        customCode: wisdomPodcastPage.customCode,
        seoImage: seoImageUrl,
     
      web: {
        desk: {
          title: wisdomPodcastPage.web.desk.title[selectedLanguage],
          description: wisdomPodcastPage.web.desk.description[selectedLanguage],
          fulldescription: wisdomPodcastPage.web.desk.fulldescription[selectedLanguage],
        },
        mob: {
          title: wisdomPodcastPage.web.mob.title[selectedLanguage],
          description: wisdomPodcastPage.web.mob.description[selectedLanguage],
          fulldescription: wisdomPodcastPage.web.mob.fulldescription[selectedLanguage],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          ...(advertisement_image && { advertisement_image }),
        },
        ...(advertisement_link && { links: advertisement_link }),
      },
      app: {
        title: wisdomPodcastPage.app.title[selectedLanguage],
        description: wisdomPodcastPage.app.description[selectedLanguage],
        images: {
          appBannerImage,
        },
      },
    };

    res.status(200).json({
      success: true,
      message: "Wisdom Podcast Config Page Data is Fetched Successfully",
      data: formattedData,
    });
  }
);


module.exports = {
  createOrUpdateWisdomPodcastPageConfig, 
  getWisdomPodcastPageConfig, 
  getWisdomPodcastPageConfigForUser, 
}