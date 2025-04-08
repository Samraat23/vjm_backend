const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { AnnuallyEventConfigModel } = require("../../../models/configPages/event/annuallyMainPage");
const {AnnuallyEvent}=require("../../../models/events/annually/list");





const createOrUpdateAnnuallyEventPageConfig = catchAsyncErrors(
    async (req, res, next) => {
        const eventId = req.params.eventId;
        let { faqSection } = req.body;

        const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

        faqSection = parseJSON(faqSection);

        const annuallyEventPageDetail =
            await AnnuallyEventConfigModel.findOneAndUpdate(
                { eventId: eventId },
                {
                    $set: {
                        faqSection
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
  
      // Send response
      return res.status(200).json({
        success: true,
        message: "Event Config Page Details are Fetched Successfully",
        data: transformedData,
      });
    }
  );

module.exports={
    createOrUpdateAnnuallyEventPageConfig,
    getAnnuallyEventPageConfig,
    getAnnuallyEventConfigBasedOnSlugForUser
}