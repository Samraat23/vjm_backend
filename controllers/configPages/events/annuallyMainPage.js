const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { AnnuallyEventConfigModel } = require("../../../models/configPages/event/annuallyMainPage");
const { AnnuallyEvent } = require("../../../models/events/annually/list");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");


const createOrUpdateAnnuallyEventPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    const eventId = req.params.eventId;
    let { faqSection,
          giftSection,
          benefitsSection

     } = req.body;

    const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

    faqSection = parseJSON(faqSection);
    giftSection = parseJSON(giftSection);
    benefitsSection=parseJSON(benefitsSection);

    if (giftSection?.leftImage) {
      giftSection.logoImage = cleanS3Path(giftSection?.logoImage);
    }

    if (giftSection?.rightImage) {
      giftSection.rightImage = cleanS3Path(giftSection?.rightImage);
    }

    if (giftSection?.bottomImage) {
      giftSection.bottomImage = cleanS3Path(giftSection?.bottomImage);
    }

    const annuallyEventPageDetail =
      await AnnuallyEventConfigModel.findOneAndUpdate(
        { eventId: eventId },
        {
          $set: {
            faqSection,
            giftSection,
            benefitsSection,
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

  if (annuallyEventConfig?.giftSection) {
      if (annuallyEventConfig.giftSection?.leftImage) {
        annuallyEventConfig.giftSection.leftImage = await getFullS3Url(
          annuallyEventConfig.giftSection?.leftImage
        );
      }
    }

    if (annuallyEventConfig?.giftSection) {
      if (annuallyEventConfig.giftSection?.rightImage) {
        annuallyEventConfig.giftSection.rightImage = await getFullS3Url(
          annuallyEventConfig.giftSection?.rightImage
        );
      }
    }

    if (annuallyEventConfig?.giftSection) {
      if (annuallyEventConfig.giftSection?.bottomImage) {
        annuallyEventConfig.giftSection.bottomImage = await getFullS3Url(
          annuallyEventConfig.giftSection?.bottomImage
        );
      }
    }

  res.status(200).json({
    success: true,
    message: "Annually Event Config is fetched Successfully",
    data: annuallyEventConfig || {},
  });
});

const getAnnuallyEventConfigBasedOnSlugForUser = catchAsyncErrors(
  async (req, res, next) => {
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

    const AnnuallyEventConfigData = await AnnuallyEventConfigModel.find({
      eventId: existingEvent?._id,
    });

    // Transform the config data
    const transformedData = AnnuallyEventConfigData.map((configItem) => {
      return Object.entries(configItem.toObject()).reduce(
        (acc, [key, value]) => {
          if (value?.active === false) {
            acc[key] = { active: false };
          } else if (value?.active === true) {
            acc[key] = value;
          }
          return acc;
        },
        {}
      );
    });

    const finalData = await replaceImagePathsWithFullUrl(transformedData);

    // Send response
    return res.status(200).json({
      success: true,
      message: "Event Config Page Details are Fetched Successfully",
      data: finalData,
    });
  }
);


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
  createOrUpdateAnnuallyEventPageConfig,
  getAnnuallyEventPageConfig,
  getAnnuallyEventConfigBasedOnSlugForUser
}