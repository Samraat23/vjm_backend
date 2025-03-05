const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { MainPageConfig, ListPageConfig } = require("../../../models/configPages/yugrishi/config");
const { cleanPathURL } = require("../../../utils/configUtils/cleanPathURL");
const { generateImageUrl } = require("../../../utils/configUtils/generateFullURL");


// Main page controller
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


// List page controller
exports.createOrUpdateListPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, bannerStatus, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const cleanedWebImages = {
      desk_banner_image: cleanPathURL(web?.web_images?.desk_banner_image),
      mob_banner_image: cleanPathURL(web?.web_images?.mob_banner_image),
      advertisement_image: cleanPathURL(web?.web_images?.advertisement_image),
    };

    const cleanedAppImage = {
      app_banner_image: cleanPathURL(app?.app_images?.app_banner_image),
    };

    const ListPageConfig = await ListPageConfig.findOneAndUpdate(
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
              
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
            },
            bannerStatus: web?.bannerStatus,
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
      message: "List Page Configuration Updated Successfully",
      data: ListPageConfig,
    });
  }
);

exports.getListPageConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const listPage = await ListPageConfig.findOne({});
  if (!listPage) {
    return next(
      new ErrorHandler("No List Page Config is Found or Fetched", 404)
    );
  }


  if (listPage.web.web_images) {
    if (listPage.web.web_images.desk_banner_image) {
      listPage.web.web_images.desk_banner_image = `${url}public${listPage.web.web_images.desk_banner_image}`;
    }
    if (listPage.web.web_images.mob_banner_image) {
      listPage.web.web_images.mob_banner_image = `${url}public${listPage.web.web_images.mob_banner_image}`;
    }
    if (listPage.web.web_images.advertisement_image) {
      listPage.web.web_images.advertisement_image = `${url}public${listPage.web.web_images.advertisement_image}`;
    }
  }

  if (listPage.app.app_images.app_banner_image) {
    listPage.app.app_images.app_banner_image = `${url}public${listPage.app.app_images.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "List Config Page Data is Fetched Successfully",
    listPageData: listPage,
  });
});


exports.getListPageConfigForUser = catchAsyncErrors(async (req, res, next) => {
  
  const type = req.query.type || "web"; 
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en";
  
  const listPage = await ListPageConfig.findOne({});
  if (!listPage) {
    return next(new ErrorHandler("No List Page Config is Found or Fetched", 404));
  }

  const deskBannerImage = listPage.web.web_images?.desk_banner_image
    ? `${url}public${listPage.web.web_images.desk_banner_image}`
    : null;

  const mobBannerImage = listPage.web.web_images?.mob_banner_image
    ? `${url}public${listPage.web.web_images.mob_banner_image}`
    : null;

  let advertisement_image = "";
  let advertisement_link = "";

  if (listPage.web.advertisement_status){
    
    advertisement_image = listPage.web.web_images?.advertisement_image
    ? `${url}public${listPage.web?.web_images?.advertisement_image}`
    : null;

    advertisement_link = listPage.web?.advertisement_link || "";
  }

  

  const appBannerImage = listPage.app.app_images?.app_banner_image
    ? `${url}public${listPage.app.app_images.app_banner_image}`
    : null;

  // Format the response based on type
  let formattedData = {};

  if (type === "web" ) {
    formattedData = {
      
      meta: {
        title: listPage.metaTitle,
        description: listPage.metaDescription,
        keyword: listPage.metaKeyword,

      },
      web: {
        desk: {
          title: listPage.web.desk.title?.[language],
          description: listPage.web.desk.description?.[language],
          
        },
        mob: {
          title: listPage.web.mob.title?.[language],
          description: listPage.web.mob.description?.[language],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          ...(advertisement_image && { advertisement_image }),
        },
        ...(advertisement_link && { links: advertisement_link }),
        bannerStatus: listPage?.web?.bannerStatus
      },
    };
  } else if (type === "app") {
    formattedData = {
      meta: {
        title: listPage.metaTitle,
        description: listPage.metaDescription,
        keyword: listPage.metaKeyword,
      },
      app: {
        title: listPage.app.title?.[language],
        description: listPage.app.description?.[language],
        images: {
          appBannerImage,
        },
      },
    };
  }

  res.status(200).json({
    success: true,
    message: "List Config Page Data is Fetched Successfully",
    data: formattedData,
  });
});
