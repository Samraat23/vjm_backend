const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const MainPageConfig = require("../../../models/configPages/yugrishi/config");
const PoojaCategoryModel = require("../../../models/yugrishi_pooja_center/category");
const PoojaEventModel = require("../../../models/yugrishi_pooja_center/event");
const { PoojaListModel } = require("../../../models/yugrishi_pooja_center/list");
const { SliderIconModel, SliderActivityModel, HeroSlider } = require("../../../models/yugrishi_pooja_center/slider");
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
  console.log("the main page config is called");
  const selectedLanguage = req.query.selectedLanguage || "en";
  const type = req.query.type ?? 'web';

  let heroSliderData = [];
  let iconSliderData = [];
  let activitySliderData = [];
  let referencePoojaList = [];
  let occasionalPoojaList = [];
  let upcomingEventList = [];
  const mainPage = await MainPageConfig.findOne({});

  // Format the response with Dynamic SelectedLanguage selection
  const formattedData = {
    meta: {
      title: mainPage?.metaTitle,
      description: mainPage?.metaDescription,
      keyword: mainPage?.metaKeyword,
    },
    overviewSection: {
      title: mainPage.web.overviewSection.title?.[selectedLanguage],
      shortDescription: mainPage.web.overviewSection.shortDescription?.[selectedLanguage],
      fullDescription: mainPage.web.overviewSection.fullDescription?.[selectedLanguage],
    },
    videoSection: {
      video_link: mainPage.web.videoSection.video_link?.[selectedLanguage],
      video_banner_image: generateImageUrl(mainPage?.web?.web_images?.video_banner_image)
    },
    poojaModelSection: {
      title: mainPage.web.poojaModelSection?.mainTitle?.[selectedLanguage],
      onlinePoojaTitle: mainPage.web.poojaModelSection?.onlinePoojaTitle?.[selectedLanguage],
      offlinePoojaTitle: mainPage.web.poojaModelSection?.offlinePoojaTitle?.[selectedLanguage],
      offline_pooja_image: generateImageUrl(mainPage?.web?.web_images?.offline_pooja_image),
      online_pooja_image: generateImageUrl(mainPage?.web?.web_images?.online_pooja_image),
    },

  };

  // Icon Slider Data Fetching 
  const existingSliderIconList = await SliderIconModel.find({ active: true }).sort({ sequence: -1 });
  if (existingSliderIconList) {
    iconSliderData = existingSliderIconList?.map((iconData) => {
      let formattedData = { ...iconData._doc }

      if (formattedData) {
        return {
          ...formattedData,
          icon_image: generateImageUrl(formattedData?.icon_image),
          title: formattedData?.title[selectedLanguage] || ''
        }
      }
    })
  }

  // Activity Slider Data Fetching 
  const existingSliderActivityList = await SliderActivityModel.find({ active: true }).sort({ sequence: -1 });
  if (existingSliderActivityList) {
    activitySliderData = existingSliderActivityList?.map((activityData) => {
      let formattedData = { ...activityData._doc }

      if (formattedData) {
        return {
          ...formattedData,
          activity_image: generateImageUrl(formattedData?.activity_image),
          title: formattedData?.title[selectedLanguage] || ''
        }
      }
    })
  }

  // Hero Slider Data Fetching 
  const existingSliderHeroList = await HeroSlider.find({ active: true }).sort({ sequence: -1 });
  if (existingSliderHeroList) {
    heroSliderData = existingSliderHeroList?.map((heroData) => {
      let formattedData = { ...heroData._doc }

      if (formattedData) {
        return {
          ...formattedData,
          banner_image: generateImageUrl(formattedData?.banner_image),
          title: formattedData?.title[selectedLanguage] || ''
        }
      }
    })
  }

  // Fetch the Pooja By Reference List
  const categoiresHavingReferenceType = await PoojaCategoryModel.find({ type: "reference", active: true }).select("name type web").sort({ sequence: 1 });
  referencePoojaList = await Promise.all(
    categoiresHavingReferenceType.map(async (categoryData) => {
      // Fetch All the Pooja List the Having the corresponding Category Id categories key name in mongodb
      const poojaListContainingCategory = await PoojaListModel.find({ categories: categoryData._id, active: true, [`${type}.active`]: true }).select(`${type} thumbnail_image sequence slug`)
        .sort({ sequence: 1 })
        .lean();

      // Format the retrieved Pooja list
      const formattedPoojaList = poojaListContainingCategory.map((poojaData) => ({
        _id: poojaData._id,
        sequence: poojaData.sequence,
        title: poojaData?.[type]?.title?.[selectedLanguage] || '',
        thumbnail_image: poojaData.thumbnail_image ? generateImageUrl(poojaData?.thumbnail_image) : null,
        slug: poojaData.slug
      }));

      // Return the final formatted category with its corresponding Pooja list
      return {
        _id: categoryData._id,
        name: categoryData.name,
        title: categoryData[type]?.title[selectedLanguage] || '',
        poojaList: formattedPoojaList,
      };
    }));

  // Fetch the Pooja By Occasion List
  const categoiresHavingOcassionType = await PoojaCategoryModel.find({ type: "occasion", active: true }).select("name type web").sort({ sequence: 1 });
  occasionalPoojaList = await Promise.all(
    categoiresHavingOcassionType.map(async (categoryData) => {
      // Fetch All the Pooja List the Having the corresponding Category Id categories key name in mongodb
      const poojaListContainingCategory = await PoojaListModel.find({ categories: categoryData._id, active: true, [`${type}.active`]: true }).select(`${type} thumbnail_image sequence slug`)
        .sort({ sequence: 1 })
        .lean();

      // Format the retrieved Pooja list
      const formattedPoojaList = poojaListContainingCategory.map((poojaData) => ({
        _id: poojaData._id,
        sequence: poojaData.sequence,
        title: poojaData?.[type]?.title?.[selectedLanguage] || '',
        thumbnail_image: poojaData.thumbnail_image ? generateImageUrl(poojaData?.thumbnail_image) : null,
        slug: poojaData.slug
      }));

      // Return the final formatted category with its corresponding Pooja list
      return {
        _id: categoryData._id,
        name: categoryData.name,
        title: categoryData[type]?.title[selectedLanguage] || '',
        poojaList: formattedPoojaList,
      };
    }));

  // Fetch the Upcoming Events in Main Page Config
  const upcomingEvents = await PoojaEventModel.find({
    dateTime: { $gte: new Date() },
    active: true
  })
    .populate({
      path: "pooja",
      select: "active slug categories"
    })
    .sort({ dateTime: 1 })
    .select("title content thumbnail_image pooja dateTime");

  // Transform the response based on selectedLanguage
  upcomingEventList = upcomingEvents.map(event => ({
    title: event.title,
    content: {
      title: event.content.title[selectedLanguage] || event.content.title["en"],
      shortDescription: event.content.shortDescription[selectedLanguage] || event.content.shortDescription["en"],
      description: event.content.description[selectedLanguage] || event.content.description["en"],
    },
    pooja: event.pooja,
    thumbnail_image: event.thumbnail_image ? generateImageUrl(event?.thumbnail_image) : null,
    dateTime: event.dateTime
  }));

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
  });
});