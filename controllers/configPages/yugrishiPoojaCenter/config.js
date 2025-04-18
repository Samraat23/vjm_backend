const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PoojaEventModel = require("../../../models/yugrishiPoojaCenter/event");
const {
  MainPageConfigModel,
  ListPageConfigModel,
} = require("../../../models/configPages/yugrishiPoojaCenter/config");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const {
  generateImageUrl,
} = require("../../../utils/configUtils/generateFullURL");
const ErrorHandler = require("../../../utils/errorHandler");
const PoojaPurnimaModel = require("../../../models/yugrishiPoojaCenter/purnima");
const {
  SliderActivityModel,
  HeroSlider,
  SliderIconModel,
} = require("../../../models/yugrishiPoojaCenter/slider");
const PoojaCategoryModel = require("../../../models/yugrishiPoojaCenter/category");
const { PoojaListModel } = require("../../../models/yugrishiPoojaCenter/list");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");
const list = require("../../../models/yugrishiPoojaCenter/list");

// Main page controller
const createOrUpdateMainPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, customCode, web } = req.body;

    if (web) {
      web = JSON.parse(web);
    }

    const WebImages = {
      video_banner_image: cleanS3Path(web?.web_images?.video_banner_image),
      online_pooja_image: cleanS3Path(web?.web_images?.online_pooja_image),
      offline_pooja_image: cleanS3Path(web?.web_images?.offline_pooja_image),
    };

    let seoImgURL;
    if (req.files) {
      const { seoImage } = req.files;
      if (seoImage) seoImgURL = seoImage[0]?.key;
    }

    const mainPageConfig = await MainPageConfigModel.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          customCode,
          seoImage: seoImgURL,
          web: {
            web_images: WebImages,
            overviewSection: {
              title: web?.overviewSection?.title,
              shortDescription: web?.overviewSection?.shortDescription,
              fullDescription: web?.overviewSection?.fullDescription,
            },
            videoSection: {
              video_link: web?.videoSection?.video_link,
            },
            poojaModelSection: {
              mainTitle: web?.poojaModelSection?.mainTitle,
              onlinePoojaTitle: web?.poojaModelSection?.onlinePoojaTitle,
              offlinePoojaTitle: web?.poojaModelSection?.offlinePoojaTitle,
            },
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

const getMainPageConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const mainPage = await MainPageConfigModel.findOne({});

  if (!mainPage) {
    return next(
      new ErrorHandler("NO Main Page Config is Found or Fetched", 404)
    );
  }

  if (mainPage.web.web_images) {
    if (mainPage.web.web_images.video_banner_image) {
      mainPage.web.web_images.video_banner_image = await getFullS3Url(
        mainPage.web.web_images.video_banner_image
      );
    }
    if (mainPage.web.web_images.online_pooja_image) {
      mainPage.web.web_images.online_pooja_image = await getFullS3Url(
        mainPage.web.web_images.online_pooja_image
      );
    }
    if (mainPage.web.web_images.offline_pooja_image) {
      mainPage.web.web_images.offline_pooja_image = await getFullS3Url(
        mainPage.web.web_images.offline_pooja_image
      );
    }

    if (mainPage.seoImage) {
      mainPage.seoImage = await getFullS3Url(mainPage.seoImage);
    }
  }

  res.status(200).json({
    success: true,
    message: "Main Config Page Data is Fetched Successfully",
    mainPageData: mainPage,
  });
});

const getMainPageConfigForUser = catchAsyncErrors(async (req, res, next) => {
  const selectedLanguage = req.query.selectedLanguage || "en";
  const type = req.query.type ?? "web";

  let heroSliderData = [];
  let iconSliderData = [];
  let activitySliderData = [];
  let referencePoojaList = [];
  let occasionalPoojaList = [];
  let upcomingEventList = [];
  let purnimaList = [];
  const mainPage = await MainPageConfigModel.findOne({});

  const seoImageURL = mainPage.seoImage
    ? await getFullS3Url(mainPage.seoImage)
    : null;

  // Format the response with Dynamic SelectedLanguage selection
  const formattedData = {
    metaTitle: mainPage?.metaTitle,
    metaDescription: mainPage?.metaDescription,
    metaKeyword: mainPage?.metaKeyword,
    customCode: mainPage?.customCode,
    seoImage: seoImageURL,

    overviewSection: {
      title: mainPage.web.overviewSection.title?.[selectedLanguage],
      shortDescription:
        mainPage.web.overviewSection.shortDescription?.[selectedLanguage],
      fullDescription:
        mainPage.web.overviewSection.fullDescription?.[selectedLanguage],
    },
    videoSection: {
      video_link: mainPage.web.videoSection.video_link,
      video_banner_image: await getFullS3Url(
        mainPage?.web?.web_images?.video_banner_image
      ),
    },
    poojaModelSection: {
      title: mainPage.web.poojaModelSection?.mainTitle?.[selectedLanguage],
      onlinePoojaTitle:
        mainPage.web.poojaModelSection?.onlinePoojaTitle?.[selectedLanguage],
      offlinePoojaTitle:
        mainPage.web.poojaModelSection?.offlinePoojaTitle?.[selectedLanguage],
      offline_pooja_image: await getFullS3Url(
        mainPage?.web?.web_images?.offline_pooja_image
      ),
      online_pooja_image: await getFullS3Url(
        mainPage?.web?.web_images?.online_pooja_image
      ),
    },
  };

  // Icon Slider Data Fetching
  const existingSliderIconList = await SliderIconModel.find({
    active: true,
  }).sort({ sequence: -1 });
  if (existingSliderIconList) {
    iconSliderData = await Promise.all(
      existingSliderIconList?.map(async (iconData) => {
        let formattedData = { ...iconData._doc };

        if (formattedData) {
          return {
            ...formattedData,
            icon_image: await getFullS3Url(formattedData?.icon_image),
            title: formattedData?.title[selectedLanguage] || "",
          };
        }
      })
    );
  }

  // Activity Slider Data Fetching
  const existingSliderActivityList = await SliderActivityModel.find({
    active: true,
  }).sort({ sequence: -1 });
  if (existingSliderActivityList) {
    activitySliderData = await Promise.all(
      existingSliderActivityList?.map(async (activityData) => {
        let formattedData = { ...activityData._doc };

        if (formattedData) {
          return {
            ...formattedData,
            activity_image: await getFullS3Url(formattedData?.activity_image),
            title: formattedData?.title[selectedLanguage] || "",
          };
        }
      })
    );
  }

  // Hero Slider Data Fetching
  const existingSliderHeroList = await HeroSlider.find({ active: true }).sort({
    sequence: -1,
  });
  if (existingSliderHeroList) {
    heroSliderData = await Promise.all(
      existingSliderHeroList?.map(async (heroData) => {
        let formattedData = { ...heroData._doc };

        if (formattedData) {
          return {
            ...formattedData,
            banner_image: await getFullS3Url(formattedData?.banner_image),
            title: formattedData?.title[selectedLanguage] || "",
          };
        }
      })
    );
  }

  // Fetch the Pooja By Reference List
  const categoiresHavingReferenceType = await PoojaCategoryModel.find({
    type: "reference",
    active: true,
    [`${type}.active`]: true,
  })
    .select("name type web")
    .sort({ sequence: 1 });
  referencePoojaList = await Promise.all(
    categoiresHavingReferenceType.map(async (categoryData) => {
      // Fetch All the Pooja List the Having the corresponding Category Id categories key name in mongodb
      const poojaListContainingCategory = await PoojaListModel.find({
        categories: categoryData._id,
        active: true,
        [`${type}.active`]: true,
      })
        .select(`${type} thumbnail_image sequence slug`)
        .sort({ sequence: 1 })
        .lean();

      // Format the retrieved Pooja list
      const formattedPoojaList = await Promise.all(
        poojaListContainingCategory.map(async (poojaData) => ({
          _id: poojaData._id,
          sequence: poojaData.sequence,
          title: poojaData?.[type]?.title?.[selectedLanguage] || "",
          thumbnail_image: poojaData.thumbnail_image
            ? await getFullS3Url(poojaData?.thumbnail_image)
            : null,
          slug: poojaData.slug,
        }))
      );

      // Return the final formatted category with its corresponding Pooja list
      return {
        _id: categoryData._id,
        name: categoryData.name,
        title: categoryData[type]?.title[selectedLanguage] || "",
        poojaList: formattedPoojaList,
      };
    })
  );

  // Fetch the Pooja By Occasion Lists
  const categoiresHavingOcassionType = await PoojaCategoryModel.find({
    type: "occasion",
    active: true,
    [`${type}.active`]: true,
  })
    .select("name type web")
    .sort({ sequence: 1 });
  occasionalPoojaList = await Promise.all(
    categoiresHavingOcassionType.map(async (categoryData) => {
      // Fetch All the Pooja List the Having the corresponding Category Id categories key name in mongodb
      const poojaListContainingCategory = await PoojaListModel.find({
        categories: categoryData._id,
        active: true,
        [`${type}.active`]: true,
      })
        .select(`${type} thumbnail_image sequence slug`)
        .sort({ sequence: 1 })
        .lean();

      // Format the retrieved Pooja list
      const formattedPoojaList = await Promise.all(
        poojaListContainingCategory.map(async (poojaData) => ({
          _id: poojaData._id,
          sequence: poojaData.sequence,
          title: poojaData?.[type]?.title?.[selectedLanguage] || "",
          thumbnail_image: poojaData.thumbnail_image
            ? await getFullS3Url(poojaData?.thumbnail_image)
            : null,
          slug: poojaData.slug,
        }))
      );

      // Return the final formatted category with its corresponding Pooja list
      return {
        _id: categoryData._id,
        name: categoryData.name,
        title: categoryData[type]?.title[selectedLanguage] || "",
        poojaList: formattedPoojaList,
      };
    })
  );

  // Fetch the Upcoming Events in Main Page Config
  const upcomingEvents = await PoojaEventModel.find({
    dateTime: { $gte: new Date() },
    active: true,
  })
    .populate({
      path: "pooja",
      select: "active slug categories",
    })
    .sort({ dateTime: 1 })
    .select("title content thumbnail_image pooja dateTime");

  // Transform the response based on selectedLanguage
  upcomingEventList = await Promise.all(
    upcomingEvents.map(async (event) => ({
      title: event.title,
      content: {
        title:
          event.content.title[selectedLanguage] || event.content.title["en"],
        shortDescription:
          event.content.shortDescription[selectedLanguage] ||
          event.content.shortDescription["en"],
        description:
          event.content.description[selectedLanguage] ||
          event.content.description["en"],
        location:
          event.content.location[selectedLanguage] ||
          event.content.location["en"],
      },
      pooja: event.pooja,
      thumbnail_image: event.thumbnail_image
        ? await getFullS3Url(event?.thumbnail_image)
        : null,
      dateTime: event.dateTime,
    }))
  );

  // Fetch Purnima for the Main Page Purnima List
  const existingPurnimaList = await PoojaPurnimaModel.find({
    active: true,
    date: { $gte: new Date().setHours(0, 0, 0, 0) },
  })
    .populate({ path: "pooja", select: `web app slug` })
    .sort({ sequence: -1 });

  if (existingPurnimaList) {
    purnimaList = existingPurnimaList?.map((purnimaData) => ({
      ...purnimaData._doc,
      content: {
        title: purnimaData?.content?.title[selectedLanguage] ?? "",
        date: purnimaData?.content?.date[selectedLanguage] ?? "",
        time: purnimaData?.content?.time[selectedLanguage] ?? "",
        vrat: purnimaData?.content?.vrat[selectedLanguage] ?? "",
      },
      pooja: {
        title: purnimaData?.pooja?.[type]?.title?.[selectedLanguage] ?? "",
        slug: purnimaData?.pooja?.slug,
      },
    }));
  }

  res.status(200).json({
    success: true,
    message: "Main Config Page Data is Fetched Successfully",
    data: formattedData || {},
    iconSliderData: iconSliderData || [],
    activitySliderData: activitySliderData || [],
    heroSliderData: heroSliderData || [],
    referencePoojaList: referencePoojaList || [],
    occasionalPoojaList: occasionalPoojaList || [],
    upcomingEventList: upcomingEventList || [],
    purnimaList: purnimaList || [],
  });
});

// List page controller
const createOrUpdateListPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    let {
      metaTitle,
      metaDescription,
      metaKeyword,
      customCode,
      bannerStatus,
      web,
      app,
    } = req.body;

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

    const ListPageConfig = await ListPageConfigModel.findOneAndUpdate(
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

const getListPageConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const listPage = await ListPageConfigModel.findOne({});
  if (!listPage) {
    return next(
      new ErrorHandler("No List Page Config is Found or Fetched", 404)
    );
  }

  if (listPage.web.web_images) {
    if (listPage.web.web_images.desk_banner_image) {
      listPage.web.web_images.desk_banner_image = await getFullS3Url(
        listPage.web.web_images.desk_banner_image
      );
    }
    if (listPage.web.web_images.mob_banner_image) {
      listPage.web.web_images.mob_banner_image = await getFullS3Url(
        listPage.web.web_images.mob_banner_image
      );
    }
    if (listPage.web.web_images.advertisement_image) {
      listPage.web.web_images.advertisement_image = await getFullS3Url(
        listPage.web.web_images.advertisement_image
      );
    }
  }

  if (listPage.app.app_images.app_banner_image) {
    listPage.app.app_images.app_banner_image = await getFullS3Url(
      listPage.app.app_images.app_banner_image
    );
  }

  if (listPage.seoImage) {
    listPage.seoImage = await getFullS3Url(listPage.seoImage);
  }

  res.status(200).json({
    success: true,
    message: "List Config Page Data is Fetched Successfully",
    listPageData: listPage,
  });
});

// list for user
const getListPageConfigForUser = catchAsyncErrors(async (req, res, next) => {
  const type = req.query.type || "web";
  const url = process.env.SERVER_URL;
  const selectedLanguage = req.query.selectedLanguage || "en";

  const listPage = await ListPageConfigModel.findOne({});
  if (!listPage) {
    return next(
      new ErrorHandler("No List Page Config is Found or Fetched", 404)
    );
  }

  const deskBannerImage = listPage.web.web_images?.desk_banner_image
    ? await getFullS3Url(listPage.web.web_images.desk_banner_image)
    : null;

  const mobBannerImage = listPage.web.web_images?.mob_banner_image
    ? await getFullS3Url(listPage.web.web_images.mob_banner_image)
    : null;

  const seoImageURL = listPage.seoImage
    ? await getFullS3Url(listPage.seoImage)
    : null;

  let advertisement_image = "";
  let advertisement_link = "";

  if (listPage.web.advertisement_status) {
    advertisement_image = listPage.web.web_images?.advertisement_image
      ? await getFullS3Url(listPage.web?.web_images?.advertisement_image)
      : null;

    advertisement_link = listPage.web?.advertisement_link || "";
  }

  const appBannerImage = listPage.app.app_images?.app_banner_image
    ? await getFullS3Url(listPage.app.app_images.app_banner_image)
    : null;

  // Format the response based on type
  let formattedData = {};

  if (type === "web") {
    formattedData = {
   
        metaTitle: listPage.metaTitle,
        metaDescription: listPage.metaDescription,
        metaKeyword: listPage.metaKeyword,
        customCode: listPage.customCode,
        seoImage: seoImageURL,
    
      web: {
        desk: {
          title: listPage.web.desk.title?.[selectedLanguage],
          description: listPage.web.desk.description?.[selectedLanguage],
        },
        mob: {
          title: listPage.web.mob.title?.[selectedLanguage],
          description: listPage.web.mob.description?.[selectedLanguage],
        },
        images: {
          deskBannerImage,
          mobBannerImage,
          ...(advertisement_image && { advertisement_image }),
        },
        ...(advertisement_link && { links: advertisement_link }),
        bannerStatus: listPage?.web?.bannerStatus,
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
        title: listPage.app.title?.[selectedLanguage],
        description: listPage.app.description?.[selectedLanguage],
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

module.exports = {
  createOrUpdateMainPageConfig,
  getMainPageConfig,
  getMainPageConfigForUser,
  createOrUpdateListPageConfig,
  getListPageConfig,
  getListPageConfigForUser,
};
