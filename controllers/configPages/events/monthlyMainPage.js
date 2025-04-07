const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const {
  MonthlyEventConfigModel,
} = require("../../../models/configPages/event/monthlyMainPage");
const FeaturedStoriesConfig = require("../../../models/configPages/news/featuredStories");
const { MonthlyEvent } = require("../../../models/events/monthly/list");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createOrUpdateMonthlyEventPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    const eventId = req.params.eventId;
    let {
      timerCountdownSection,
      aboutEventMultipleVideoSection,
      upcomingProgramSection,
      overviewSection,
      commonDetailSection,
      mainVideoSection,
      eventCalendarSection,
      upcomingEventSection,
      faqSection,
      testimonialSection,
      articleNewsBlogSection,
      socialImpactSection,
      gallerySection,
    } = req.body;

    // Parse JSON strings into objects if they exist
    const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

    timerCountdownSection = parseJSON(timerCountdownSection);
    aboutEventMultipleVideoSection = parseJSON(aboutEventMultipleVideoSection);
    upcomingProgramSection = parseJSON(upcomingProgramSection);
    overviewSection = parseJSON(overviewSection);
    commonDetailSection = parseJSON(commonDetailSection);
    mainVideoSection = parseJSON(mainVideoSection);
    eventCalendarSection = parseJSON(eventCalendarSection);
    upcomingEventSection = parseJSON(upcomingEventSection);
    faqSection = parseJSON(faqSection);
    testimonialSection = parseJSON(testimonialSection);
    articleNewsBlogSection = parseJSON(articleNewsBlogSection);
    socialImpactSection = parseJSON(socialImpactSection);
    gallerySection = parseJSON(gallerySection);

    if (overviewSection?.backgroundImage) {
      overviewSection.backgroundImage = cleanS3Path(
        overviewSection?.backgroundImage
      );
    }

    if (faqSection?.bottomImage) {
      faqSection.bottomImage = cleanS3Path(faqSection?.bottomImage);
    }

    if (articleNewsBlogSection?.logoImage) {
      articleNewsBlogSection.logoImage = cleanS3Path(
        articleNewsBlogSection?.logoImage
      );
    }
    if (socialImpactSection?.logoImage) {
      socialImpactSection.logoImage = cleanS3Path(
        socialImpactSection?.logoImage
      );
    }
    if (gallerySection?.logoImage) {
      gallerySection.logoImage = cleanS3Path(gallerySection?.logoImage);
    }

    const monthlyEventPageDetail =
      await MonthlyEventConfigModel.findOneAndUpdate(
        { eventId: eventId },
        {
          $set: {
            eventId,
            timerCountdownSection,
            aboutEventMultipleVideoSection,
            upcomingProgramSection,
            overviewSection,
            commonDetailSection,
            mainVideoSection,
            eventCalendarSection,
            upcomingEventSection,
            faqSection,
            testimonialSection,
            articleNewsBlogSection,
            socialImpactSection,
            gallerySection,
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

    res.status(200).json({
      success: true,
      message: "Monthly Event Page Details Updated Successfully",
      data: monthlyEventPageDetail,
    });
  }
);

const getMonthlyEventPageConfig = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  const monthlyEventConfig = await MonthlyEventConfigModel.findOne({
    eventId: eventId,
  });

  if (!monthlyEventConfig) {
    return res.status(200).json({
      success: true,
      message: "No Monthly Event Config Found",
      data: {},
    });
  }

  if (monthlyEventConfig?.overviewSection) {
    if (monthlyEventConfig.overviewSection?.backgroundImage) {
      monthlyEventConfig.overviewSection.backgroundImage = await getFullS3Url(
        monthlyEventConfig.overviewSection?.backgroundImage
      );
    }
  }

  if (monthlyEventConfig?.faqSection) {
    if (monthlyEventConfig.faqSection?.bottomImage) {
      monthlyEventConfig.faqSection.bottomImage = await getFullS3Url(
        monthlyEventConfig.faqSection?.bottomImage
      );
    }
  }

  if (monthlyEventConfig?.articleNewsBlogSection) {
    if (monthlyEventConfig?.articleNewsBlogSection?.logoImage) {
      monthlyEventConfig.articleNewsBlogSection.logoImage = await getFullS3Url(
        monthlyEventConfig?.articleNewsBlogSection?.logoImage
      );
    }
  }

  if (monthlyEventConfig?.socialImpactSection) {
    if (monthlyEventConfig?.socialImpactSection?.logoImage) {
      monthlyEventConfig.socialImpactSection.logoImage = await getFullS3Url(
        monthlyEventConfig?.socialImpactSection?.logoImage
      );
    }
  }

  if (monthlyEventConfig?.gallerySection) {
    if (monthlyEventConfig?.gallerySection?.logoImage) {
      monthlyEventConfig.gallerySection.logoImage = await getFullS3Url(
        monthlyEventConfig?.gallerySection?.logoImage
      );
    }
  }

  res.status(200).json({
    success: true,
    message: "Monthly Event Config is Fetched Successfully",
    data: monthlyEventConfig || {},
  });
});

// Get Monthly Page Config For the User
const getMonthlyEventConfigBasedOnSlugForUser = catchAsyncErrors(
  async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const eventSlug = req.params.eventSlug;

    const existingEvent = await MonthlyEvent.findOne({
      slug: eventSlug,
      active: true,
    });

    console.log("The existingEvent value is:", existingEvent);

    if (!existingEvent) {
      return new ErrorHandler("No Event is Found with Provided Slug");
    }

    // Found the mainPage Monthly Event Config

    const monthlyEventConfigData = await MonthlyEventConfigModel.findOne({
      eventId: existingEvent?._id,
    });

    const isLanguageSchema = (field) =>
      field &&
      typeof field === "object" &&
      Object.keys(field).some((key) => ["en", "hi"].includes(key));

    const filterLanguageFields = (obj) => {
      if (Array.isArray(obj)) {
        return obj.map(filterLanguageFields);
      }

      if (typeof obj === "object" && obj !== null) {
        const newObj = {};
        for (const [key, value] of Object.entries(obj)) {
          if (isLanguageSchema(value)) {
            newObj[key] = value[selectedLanguage] || "";
          } else if (typeof value === "object") {
            newObj[key] = filterLanguageFields(value);
          } else {
            newObj[key] = value;
          }
        }
        return newObj;
      }

      return obj;
    };

    const transformedData = Object.entries(
      monthlyEventConfigData.toObject()
    ).reduce((acc, [key, value]) => {
      if (value?.active === false) {
        acc[key] = { active: false };
      } else if (value?.active === true) {
        acc[key] = filterLanguageFields(value);
      }
      return acc;
    }, {});

    // ✅ Replace image paths with full URLs
    const finalData = await replaceImagePathsWithFullUrl(transformedData);

    return res.status(200).json({
      success: true,
      message: "Event Config Page Details are Fetched Successfully",
      data: finalData,
    });
  }
);

// Add a recursive function to update all image paths
const replaceImagePathsWithFullUrl = async (obj) => {
  if (Array.isArray(obj)) {
    return Promise.all(obj.map(replaceImagePathsWithFullUrl));
  }

  if (typeof obj === "object" && obj !== null) {
    const updatedObj = {};
    for (const [key, value] of Object.entries(obj)) {
      if (
        typeof value === "string" &&
        value.startsWith("public/") &&
        (key.toLowerCase().includes("image") || value.match(/\.(jpg|jpeg|png|gif|webp)$/i))
      ) {
        console.log("✅ Image path matched:", value);
        updatedObj[key] = await getFullS3Url(value);
      } else if (typeof value === "object") {
        updatedObj[key] = await replaceImagePathsWithFullUrl(value);
      } else {
        updatedObj[key] = value;
      }
    }
    return updatedObj;
  }

  return obj;
};

module.exports = {
  createOrUpdateMonthlyEventPageConfig,
  getMonthlyEventPageConfig,
  getMonthlyEventConfigBasedOnSlugForUser,
};
