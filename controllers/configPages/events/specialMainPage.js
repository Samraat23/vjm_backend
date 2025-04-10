const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { SpecialEventConfigModel } = require("../../../models/configPages/event/specialMainPage");
const { SpecialEvent } = require("../../../models/events/special/list");

const createOrUpdateSpecialMainPageConfig = catchAsyncErrors(
    async (req, res, next) => {
        const eventId = req.params.eventId;
        let {
            specialMidSection,
            aboutSpecialEvent,
            competitionSpecialEventSection,
            mainVideoSection,
            whyJoinEventSection,
            gallerySection,
            faqSection,
        } = req.body

        const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

        specialMidSection = parseJSON(specialMidSection);
        aboutSpecialEvent = parseJSON(aboutSpecialEvent);
        competitionSpecialEventSection = parseJSON(competitionSpecialEventSection);
        mainVideoSection = parseJSON(mainVideoSection);
        whyJoinEventSection = parseJSON(whyJoinEventSection);
        gallerySection = parseJSON(gallerySection);
        faqSection = parseJSON(faqSection);


        const specialEventPageDetail = await SpecialEventConfigModel.findOneAndUpdate(
        { eventId: eventId },
        {
          $set: {
            eventId,
            specialMidSection,
            aboutSpecialEvent,
            competitionSpecialEventSection,
            mainVideoSection,
            whyJoinEventSection,
            gallerySection,
            faqSection,
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

    res.status(200).json({
      success: true,
      message: "Special Event Page Details Updated Successfully",
      data: specialEventPageDetail,
    });
    }
)

// Get  
const getSpecialEventPageConfig = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  const specialEventConfig = await SpecialEventConfigModel.findOne({
    eventId: eventId,
  });

  if (!specialEventConfig) {
    return res.status(200).json({
      success: true,
      message: "No Special Event Config Found",
      data: {},
    });
  }

  
  res.status(200).json({
    success: true,
    message: "Special Event Config is Fetched Successfully",
    data: specialEventConfig || {},
  });
});


// Get Special Page Config For the User
const getSpecialEventConfigBasedOnSlugForUser = catchAsyncErrors(
  async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const eventSlug = req.params.eventSlug;

    const existingEvent = await SpecialEvent.findOne({
      slug: eventSlug,
      active: true,
    });

    if (!existingEvent) {
      return new ErrorHandler("No Event is Found with Provided Slug");
    }

    // Found the mainPage Special Event Config

    const specialEventConfigData = await SpecialEventConfigModel.findOne({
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
      specialEventConfigData.toObject()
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
    createOrUpdateSpecialMainPageConfig,
    getSpecialEventPageConfig,
    getSpecialEventConfigBasedOnSlugForUser
};