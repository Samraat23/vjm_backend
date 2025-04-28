const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const { CustomEventConfigModel } = require("@models/configPages/event/customMainPage");
const { CustomEvent } = require("@models/events/custom/list");
const { cleanS3Path } = require("@utils/configUtils/cleanPathURL");
const { replaceImagePathsWithFullUrl } = require("@utils/configUtils/generateFullURL");
const { getFullS3Url } = require("@utils/generateS3FullURL");


const createOrUpdateCustomEventPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    const eventId = req.params.eventId;
    let { 
          mainVideoSection,
          headerType

     } = req.body;

    const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

  
    mainVideoSection = parseJSON(mainVideoSection);

    const customEventPageDetail =
      await CustomEventConfigModel.findOneAndUpdate(
        { eventId: eventId },
        {
          $set: {
            headerType,
            mainVideoSection
          },
        },
        {
          new: true, upsert: true, setDefaultsOnInsert: true
        }
      );
    res.status(200).json({
      success: true,
      message: "Custom Event Page Details Updated Successfully",
      data: customEventPageDetail,
    });
  }
);

const getCustomEventPageConfig = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  console.log("eventid", eventId)
  const customEventConfig = await CustomEventConfigModel.findOne({
    eventId: eventId,
  });

  if (!customEventConfig) {
    return res.status(200).json({
      success: true,
      message: "No Custom Event Config Found",
      data: {},
    });
  }

  res.status(200).json({
    success: true,
    message: "Custom Event Config is fetched Successfully",
    data: customEventConfig || {},
  });
});

const getCustomEventConfigBasedOnSlugForUser = catchAsyncErrors(
  async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const eventSlug = req.params.eventSlug;

    const existingEvent = await CustomEvent.findOne({
      slug: eventSlug,
      active: true,
    });

    console.log("The existingEvent value is:", existingEvent);

    if (!existingEvent) {
      return new ErrorHandler("No Event is Found with Provided Slug");
    }

    // Found the mainPage Monthly Event Config

    const CustomEventConfigData = await CustomEventConfigModel.findOne({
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
      CustomEventConfigData.toObject()
    ).reduce((acc, [key, value]) => {
      if (value?.active === false) {
        acc[key] = { active: false };
      } else if (value?.active === true) {
        acc[key] = filterLanguageFields(value);
      }
      return acc;
    }, {});

    const finalData = await replaceImagePathsWithFullUrl(transformedData);

    // Send response
    return res.status(200).json({
      success: true,
      message: "Event Config Page Details are Fetched Successfully",
      data: finalData,
    });
  }
);

module.exports = {
  createOrUpdateCustomEventPageConfig,
  getCustomEventPageConfig,
  getCustomEventConfigBasedOnSlugForUser
}