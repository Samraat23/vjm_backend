const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { AnnuallyEventConfigModel } = require("../../../models/configPages/event/annuallyMainPage");
const { AnnuallyEvent } = require("../../../models/events/annually/list");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const { replaceImagePathsWithFullUrl } = require("../../../utils/configUtils/generateFullURL");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");


const createOrUpdateAnnuallyEventPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    const eventId = req.params.eventId;
    let { 
          mainVideoSection,
          headerType

     } = req.body;

    const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

  
    mainVideoSection = parseJSON(mainVideoSection);

    const annuallyEventPageDetail =
      await AnnuallyEventConfigModel.findOneAndUpdate(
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
      message: "Annually Event Page Details Updated Successfully",
      data: annuallyEventPageDetail,
    });
  }
);

const getAnnuallyEventPageConfig = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  console.log("eventid", eventId)
  const annuallyEventConfig = await AnnuallyEventConfigModel.findOne({
    eventId: eventId,
  });

  if (!annuallyEventConfig) {
    return res.status(200).json({
      success: true,
      message: "No Annually Event Config Found",
      data: {},
    });
  }

  res.status(200).json({
    success: true,
    message: "Annually Event Config is fetched Successfully",
    data: annuallyEventConfig || {},
  });
});

const getAnnuallyEventConfigBasedOnSlugForUser = catchAsyncErrors(
  async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const eventSlug = req.params.eventSlug;

    const existingEvent = await AnnuallyEvent.findOne({
      slug: eventSlug,
      active: true,
    });

    console.log("The existingEvent value is:", existingEvent);

    if (!existingEvent) {
      return new ErrorHandler("No Event is Found with Provided Slug");
    }

    // Found the mainPage Monthly Event Config

    const AnnuallyEventConfigData = await AnnuallyEventConfigModel.findOne({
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
      AnnuallyEventConfigData.toObject()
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
  createOrUpdateAnnuallyEventPageConfig,
  getAnnuallyEventPageConfig,
  getAnnuallyEventConfigBasedOnSlugForUser
}