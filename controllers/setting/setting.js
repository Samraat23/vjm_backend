const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const { AnnuallyEventConfigModel } = require("../../models/configPages/event/annuallyMainPage");
const { MeditationEventConfigSchema } = require("../../models/configPages/event/meditationMainPage");
const { MonthlyEventConfigModel } = require("../../models/configPages/event/monthlyMainPage");
const { AnnuallyEvent } = require("../../models/events/annually/list");
const { headerEventModel } = require("../../models/events/annually/utils/header");
const { MeditationHeaderEventModel } = require("../../models/events/meditation/utils/header");
const SettingModel = require("@models/setting/setting");
const { cleanS3Path } = require("@utils/configUtils/cleanPathURL");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

const createOrUpdateSetting = catchAsyncErrors(async (req, res, next) => {
  let { img, general, app, social_links, seo, contactUs } = req.body;

  if (img) {
    img = JSON.parse(img);
  }
  if (general) {
    general = JSON.parse(general);
  }
  if (app) {
    app = JSON.parse(app);
  }
  if (social_links) {
    social_links = JSON.parse(social_links);
  }
  if (seo) {
    seo = JSON.parse(seo);
  }
  if (contactUs) {
    contactUs = JSON.parse(contactUs);
  }

  const allImages = {
    dark_logo: cleanS3Path(img?.dark_logo),
    light_logo: cleanS3Path(img?.light_logo),
    fav_icon: cleanS3Path(img?.fav_icon),
    advertisement_image: cleanS3Path(img?.advertisement_image),
    donation: cleanS3Path(img?.donation),
  };

  const updatedSetting = await SettingModel.findOneAndUpdate(
    {},
    {
      $set: {
        img: allImages,
        general: {
          copyright: general?.copyright,
        },
        app: {
          play_store_link: app?.play_store_link,
          app_store_link: app?.app_store_link,
          spotify_link: app?.spotify_link,
          soundcloud_link: app?.soundcloud_link,
        },
        social_links: {
          facebook: social_links?.facebook,
          instagram: social_links?.instagram,
          youtube: social_links?.youtube,
          x: social_links?.x,
        },
        seo: {
          metaTitle: seo.metaTitle,
          metaDescription: seo?.metaDescription,
          metaKeyword: seo?.metaKeyword,
        },
        contactUs: {
          shortDescription: contactUs?.shortDescription,
          address: contactUs?.address,
          contact: contactUs?.contact,
          eMail: contactUs?.eMail,
        },
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  res.status(200).json({
    success: true,
    message: "Settings Updated Successfully",
    setting: updatedSetting,
  });
});

const getSetting = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  // Fetch the existing setting
  const setting = await SettingModel.findOne({});
  if (!setting) {
    return res
      .status(404)
      .json({ success: false, message: "No Settings Found" });
  }

  if (setting.img) {
    if (setting.img.dark_logo) {
      setting.img.dark_logo = await getFullS3Url(setting.img.dark_logo);
    }
    if (setting.img.light_logo) {
      setting.img.light_logo = await getFullS3Url(setting.img.light_logo);
    }
    if (setting.img.fav_icon) {
      setting.img.fav_icon = await getFullS3Url(setting.img.fav_icon);
    }
    if (setting.img.advertisement_image) {
      setting.img.advertisement_image = await getFullS3Url(
        setting.img.advertisement_image
      );
    }
    if (setting.img.donation) {
      setting.img.donation = await getFullS3Url(setting.img.donation);
    }
  }

  res.status(200).json({
    success: true,
    message: "Settings Retrieved Successfully",
    data: setting,
  });
});

const getSettingForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en";
  const setting = await SettingModel.findOne({});
  if (!setting) {
    return res.status(200).json({
      success: false,
      message: "No Setting Details were Found or Fetched",
      data: {},
    });
  }

  const fav_icon = setting.img?.fav_icon
    ? await getFullS3Url(setting.img?.fav_icon)
    : null;
  const light_logo = setting.img?.light_logo
    ? await getFullS3Url(setting.img?.light_logo)
    : null;
  const dark_logo = setting.img?.dark_logo
    ? await getFullS3Url(setting.img?.dark_logo)
    : null;
  const donation = setting.img?.donation
    ? await getFullS3Url(setting.img?.donation)
    : null;

  const formattedData = {
    img: {
      fav_icon,
      light_logo,
      dark_logo,
      donation,
    },
    general: {
      copyright: setting?.general?.copyright,
    },
    app: {
      play_store_link: setting?.app?.play_store_link,
      app_store_link: setting?.app?.app_store_link,
      spotify_link: setting?.app?.spotify_link,
      soundcloud_link: setting?.app?.soundcloud_link,
    },
    social_links: {
      facebook: setting?.social_links?.facebook,
      instagram: setting?.social_links?.instagram,
      youtube: setting?.social_links?.youtube,
      x: setting?.social_links?.x,
    },
    seo: {
      metaTitle: setting?.seo?.metaTitle,
      metaDescription: setting?.seo?.metaDescription,
      metaKeyword: setting?.seo?.metaKeyword,
    },
    contactUs: {
      shortDescription: setting?.contactUs?.shortDescription[language],
      address: setting?.contactUs?.address[language],
      contact: setting?.contactUs?.contact,
      eMail: setting?.contactUs?.eMail,
    },
  };

  res.status(200).json({
    success: true,
    message: "Setting Data is Fetched Successfully",
    data: formattedData, // Simplified structure returned
  });
});


const getCheckAllSlugForHeader = catchAsyncErrors(async (req, res, next) => {
  const annuallyHeader = await AnnuallyEventConfigModel.find({ headerType: "self" }).populate("eventId");
  const medationHeader = await MeditationEventConfigSchema.find({ headerType: "self" });
  const language = req.query.selectedLanguage || "en";

  let returndata = [];

  // Handle annuallyHeader
  if (annuallyHeader?.length > 0) {
    const annuallyPromises = annuallyHeader.map(async (item) => {
      const headerEvents = await headerEventModel.find({ eventId: item.eventId }).populate("parentId");
  
      if (!headerEvents || headerEvents.length === 0) {
        return next(new ErrorHandler("No Header Event Found", 400));
      }
  
      const formattedHeaderEvents = headerEvents.map((event) => {
        const formattedEvent = { ...event._doc };
        formattedEvent.title = event?.title?.[language] || "";
        formattedEvent.buttonText = event?.buttonText?.[language] || "";
        return formattedEvent;
      });
  
      return {
        slug: item.eventId.slug,
        header: formattedHeaderEvents,
      };
    });


    console.log("annuallyHeader", annuallyPromises);
  
    const annuallyResults = await Promise.all(annuallyPromises);
    returndata.push(...annuallyResults);
  }
  

  // Handle medationHeader
  if (medationHeader?.length > 0) {
    const meditationPromises = medationHeader.map(async (item) => {
      const headerEvent = await MeditationHeaderEventModel.find({ eventId: item?.eventId });
      return {
        slug: item?.slug,
        header: headerEvent,
      };
    });

    const meditationResults = await Promise.all(meditationPromises);
    returndata.push(...meditationResults);
  }

  res.status(200).json({
    success: true,
    returndata,
  });
});



module.exports = {
  createOrUpdateSetting,
  getSetting,
  getSettingForUser,
  getCheckAllSlugForHeader,
};
