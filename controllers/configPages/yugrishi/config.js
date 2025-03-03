const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const MainPageConfig = require("../../../models/configPages/yugrishi/config");
const { cleanPathURL } = require("../../../utils/configUtils/cleanPathURL");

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