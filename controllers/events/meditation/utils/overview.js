const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const { MeditationEvent } = require("../../../../models/events/meditation/list");
const {
  MeditationOverviewModel,
} = require("../../../../models/events/meditation/utils/overview");
const { cleanS3Path } = require("../../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../../utils/errorHandler");
const { replaceImagePathsWithFullUrl } = require("../../../../utils/configUtils/generateFullURL");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");

const createOrUpdateMeditationOverviewData = catchAsyncErrors(
  async (req, res, next) => {
    const eventId = req.params.eventId;
    let { designState, design1, design2, design3 } = req.body;

    // Utility Function for Clean the Path
    const processImageFieldForClean = (obj, field) => {
      if (obj?.[field]) {
        obj[field] = cleanS3Path(obj[field]);
      }
    };

    const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

    designState = parseJSON(designState);
    design1 = parseJSON(design1);
    design2 = parseJSON(design2);
    design3 = parseJSON(design3);

    // Convert overviewListSection from object to array
    const normalizeOverviewList = (design) => {
      if (
        design?.overviewListSection &&
        typeof design.overviewListSection === "object"
      ) {
        design.overviewListSection = Object.values(design.overviewListSection);
      }
    };

    // Normalize extraDetailListSection.extraDetails (object -> array)
    const normalizeExtraDetails = (design) => {
      if (
        design?.extraDetailListSection?.extraDetails &&
        typeof design.extraDetailListSection.extraDetails === "object" &&
        !Array.isArray(design.extraDetailListSection.extraDetails)
      ) {
        design.extraDetailListSection.extraDetails = Object.values(
          design.extraDetailListSection.extraDetails
        );
      }
    };

    // Normalize all sections
    normalizeOverviewList(design1);
    normalizeOverviewList(design2);
    normalizeOverviewList(design3);
    normalizeExtraDetails(design2);
    normalizeExtraDetails(design3);

    // Clean image paths
    const cleanDesignImages = () => {
      // Design 1
      if (designState?.design1 && design1) {
        processImageFieldForClean(design1.headerSection, "bottomImage");
        processImageFieldForClean(
          design1.featuredImageSection,
          "featuredImage"
        );
        processImageFieldForClean(
          design1.featuredImageSection,
          "buttonLogoImage"
        );
      }

      // Design 2
      if (designState?.design2 && design2) {
        processImageFieldForClean(design2.headerSection, "bottomImage");
        processImageFieldForClean(
          design2.featuredImageSection,
          "featuredImage"
        );
        processImageFieldForClean(design2.overviewSection, "buttonLogoImage");

      }

      // Design 3
      if (designState?.design3 && design3) {
        processImageFieldForClean(design3.headerSection, "bottomImage");
        processImageFieldForClean(design3.overviewSection, "buttonLogoImage");

        if (Array.isArray(design3.extraDetailListSection?.extraDetails)) {
          design3.extraDetailListSection.extraDetails.forEach((item) =>
            processImageFieldForClean(item, "logoImage")
          );
        }
      }
    };

    cleanDesignImages();

    const meditationOverviewData = await MeditationOverviewModel.findOneAndUpdate(
      { eventId },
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
      message: "Meditation Overview Details Updated Successfully",
      data: meditationOverviewData,
    });
  }
);

const getMeditationOverviewData = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  const meditationOverviewData = await MeditationOverviewModel.findOne({ eventId });

  if (!meditationOverviewData) {
    return res.status(200).json({
      success: true,
      message: "No Meditation Overview Event Data Found",
      data: {},
    });
  }

  const updatedData = meditationOverviewData.toObject();

  const processImageField = async (obj, field) => {
    if (obj?.[field]) {
      obj[field] = await getFullS3Url(obj[field]);
    }
  };

  const designState = updatedData.designState || {};

  // Design 1
  if (designState.design1 && updatedData.design1) {
    await processImageField(updatedData.design1.headerSection, "bottomImage");
    await processImageField(
      updatedData.design1.featuredImageSection,
      "featuredImage"
    );
    await processImageField(
      updatedData.design1.featuredImageSection,
      "buttonLogoImage"
    );
  }

  // Design 2
  if (designState.design2 && updatedData.design2) {
    await processImageField(updatedData.design2.headerSection, "bottomImage");
    await processImageField(
      updatedData.design2.featuredImageSection,
      "featuredImage"
    );
    await processImageField(
      updatedData.design2.overviewSection,
      "buttonLogoImage"
    );

  }

  // Design 3
  if (designState.design3 && updatedData.design3) {
    await processImageField(updatedData.design3.headerSection, "bottomImage");
    await processImageField(
      updatedData.design3.overviewSection,
      "buttonLogoImage"
    );
    await processImageField(
      updatedData.design3.extraDetailListSection,
      "logoImage"
    );

    if (
      Array.isArray(updatedData.design3.extraDetailListSection?.extraDetails)
    ) {
      for (let item of updatedData.design3.extraDetailListSection
        .extraDetails) {
        await processImageField(item, "logoImage");
      }
    }
  }

  res.status(200).json({
    success: true,
    message: "Monthly Event Config is Fetched Successfully",
    data: updatedData,
  });
});

// Get Meditation Page Config For the User
const getMeditationOverviewDataBasedOnSlugForUser = catchAsyncErrors(
  async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const eventSlug = req.params.eventSlug;

    const existingEvent = await MeditationEvent.findOne({
      slug: eventSlug,
      active: true,
    });

    if (!existingEvent) {
      return next(new ErrorHandler("No Event is Found with Provided Slug"));
    }

    const meditationOverviewData = await MeditationOverviewModel.findOne({
      eventId: existingEvent?._id,
    });

    if (!meditationOverviewData) {
      return next(new ErrorHandler("No Overview Data Found for This Event"));
    }

    // Helper to check if a field is a language schema
    const isLanguageSchema = (field) =>
      field &&
      typeof field === "object" &&
      Object.keys(field).some((key) => ["en", "hi"].includes(key));

    // Recursively replace language fields with selected language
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

    const { designState, design1, design2, design3 } =
      meditationOverviewData.toObject();

    let selectedDesign = {};

    if (designState?.design1) {
      selectedDesign = { design1: filterLanguageFields(design1) };
    } else if (designState?.design2) {
      selectedDesign = { design2: filterLanguageFields(design2) };
    } else if (designState?.design3) {
      selectedDesign = { design3: filterLanguageFields(design3) };
    }

    const dataWithImgURL = await replaceImagePathsWithFullUrl(selectedDesign);

    const finalData = {
      ...dataWithImgURL,
      designState: designState,
      eventId: existingEvent?._id,
    };

    return res.status(200).json({
      success: true,
      message: "Meditation Overview Data is Fetched Successfully",
      data: finalData,
    });
  }
);

module.exports = {
  createOrUpdateMeditationOverviewData,
  getMeditationOverviewData,
  getMeditationOverviewDataBasedOnSlugForUser,
};
