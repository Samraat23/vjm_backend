const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const {
  AnnualOverviewModel,
} = require("../../../../models/events/annually/utils/overview");

const createOrUpdateAnnualOverviewData = catchAsyncErrors(
  async (req, res, next) => {
    const eventId = req.params.eventId;
    let { designState, design1, design2, design3 } = req.body;

    // Parse JSON strings into objects if they exist
    const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

    designState = parseJSON(designState);
    design1 = parseJSON(design1);
    design2 = parseJSON(design2);
    design3 = parseJSON(design3);

    // Convert overviewListSection from object to array
    if (
      design1?.overviewListSection &&
      typeof design1.overviewListSection === "object"
    ) {
      design1.overviewListSection = Object.values(design1.overviewListSection);
    }

    if (
      design2?.overviewListSection &&
      typeof design2.overviewListSection === "object"
    ) {
      design2.overviewListSection = Object.values(design2.overviewListSection);
    }

    if (
      design3?.overviewListSection &&
      typeof design3.overviewListSection === "object"
    ) {
      design3.overviewListSection = Object.values(design3.overviewListSection);
    }

    const annualOverviewData = await AnnualOverviewModel.findOneAndUpdate(
      { eventId: eventId },
      {
        $set: {
          designState,
          design1,
          design2,
          design3,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Annual Overview Details Updated Successfully",
      data: annualOverviewData,
    });
  }
);

const getAnnualOverviewData = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  const annualOverviewData = await AnnualOverviewModel.findOne({
    eventId: eventId,
  });

  if (!annualOverviewData) {
    return res.status(200).json({
      success: true,
      message: "No Monthly Event Config Found",
      data: {},
    });
  }

  res.status(200).json({
    success: true,
    message: "Monthly Event Config is Fetched Successfully",
    data: annualOverviewData || {},
  });
});

// Get Monthly Page Config For the User
const getOverviewDataBasedOnSlugForUser = catchAsyncErrors(
  async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const eventSlug = req.params.eventSlug;

    const existingEvent = await MonthlyEvent.findOne({
      slug: eventSlug,
      active: true,
    });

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
        (key.toLowerCase().includes("image") ||
          value.match(/\.(jpg|jpeg|png|gif|webp)$/i))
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
  createOrUpdateAnnualOverviewData,
  getAnnualOverviewData,
  getOverviewDataBasedOnSlugForUser,
};
