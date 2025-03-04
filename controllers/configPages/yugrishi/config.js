const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const MainPageConfig = require("../../../models/configPages/yugrishi/config");
const { cleanPathURL } = require("../../../utils/configUtils/cleanPathURL");
const { generateImageUrl } = require("../../../utils/configUtils/generateFullURL");

exports.createOrUpdateMainPageConfig = catchAsyncErrors(
    async (req, res, next) => {
      let { metaTitle, metaDescription, metaKeyword, web, } = req.body;
  
      if (web) {
        web = JSON.parse(web);
      }
      
      const WebImages = {
        video_banner_image: cleanPathURL(web?.web_images?.video_banner_image),
        online_pooja_image: cleanPathURL(web?.web_images?.online_pooja_image),
        offline_pooja_image: cleanPathURL(web?.web_images?.offline_pooja_image),
      };
      
      
      const mainPageConfig = await MainPageConfig.findOneAndUpdate(
        {},
        {
          $set: {
            metaTitle,
            metaDescription,
            metaKeyword,
            web: {
                web_images: WebImages,
                overviewSection:{
                    title: web?.overviewSection?.title,
                    shortDescription: web?.overviewSection?.shortDescription,
                    fullDescription: web?.overviewSection?.fullDescription,
                },
                videoSection:{
                    video_link: web?.videoSection?.video_link,
                },
                poojaModelSection:{
                    mainTitle: web?.poojaModelSection?.mainTitle,
                    onlinePoojaTitle: web?.poojaModelSection?.onlinePoojaTitle,
                    offlinePoojaTitle: web?.poojaModelSection?.offlinePoojaTitle,
                }
            },
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
  
      res.status(200).json({
        success: true,
        message: "Configuration Updated Successfully",
        data: mainPageConfig,
      });
    }
);


exports.getMainPageConfig = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
  
    const mainPage = await MainPageConfig.findOne({});

    if (!mainPage) {
      return next(
        new ErrorHandler("NO Main Page Config is Found or Fetched", 404)
      );
    }
  
  
    if (mainPage.web.web_images) {
      if (mainPage.web.web_images.video_banner_image) {
        mainPage.web.web_images.video_banner_image = `${url}public${mainPage.web.web_images.video_banner_image}`;
      }
      if (mainPage.web.web_images.online_pooja_image) {
        mainPage.web.web_images.online_pooja_image = `${url}public${mainPage.web.web_images.online_pooja_image}`;
      }
      if (mainPage.web.web_images.offline_pooja_image) {
        mainPage.web.web_images.offline_pooja_image = `${url}public${mainPage.web.web_images.offline_pooja_image}`;
      }
    }
    
    res.status(200).json({
      success: true,
      message: "Main Config Page Data is Fetched Successfully",
      mainPageData: mainPage,
    });
  });


exports.getMainPageConfigForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en"; 
  const mainPage = await MainPageConfig.findOne({});
  // if (!mainPage) {
  //   return next(
  //     new ErrorHandler("NO Main Page Config is Found or Fetched", 404)
  //   );
  // }

  // Format the response with dynamic language selection
  const formattedData = {
    meta: {
      title: mainPage?.metaTitle,
      description: mainPage?.metaDescription,
      keyword: mainPage?.metaKeyword,
    },
      overviewSection: {
        title: mainPage.web.overviewSection.title?.[language],
        shortDescription: mainPage.web.overviewSection.shortDescription?.[language],
        fullDescription: mainPage.web.overviewSection.fullDescription?.[language],
      },
      videoSection: {
        video_link: mainPage.web.videoSection.video_link?.[language],
        video_banner_image: generateImageUrl(mainPage?.web?.web_images?.video_banner_image)
      },
      poojaModelSection:{
        title: mainPage.web.poojaModelSection?.mainTitle?.[language],
        onlinePoojaTitle: mainPage.web.poojaModelSection?.onlinePoojaTitle?.[language],
        offlinePoojaTitle: mainPage.web.poojaModelSection?.offlinePoojaTitle?.[language],
        offline_pooja_image: generateImageUrl(mainPage?.web?.web_images?.offline_pooja_image),
        online_pooja_image: generateImageUrl(mainPage?.web?.web_images?.online_pooja_image),
      },
      
  };

  res.status(200).json({
    success: true,
    message: "Main Config Page Data is Fetched Successfully",
    data: formattedData || {},
  });
});