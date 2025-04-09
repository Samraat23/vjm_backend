const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const { specialEvent } = require("../../../../models/events/special/list");
const { SpecialWhyJoinModel } = require("../../../../models/events/special/utils/whyJoin");
const { cleanS3Path } = require("../../../../utils/configUtils/cleanPathURL");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");

const createOrUpdateSpecialWhyJoin = catchAsyncErrors(
  async (req, res, next) => {
    const eventId = req.params.eventId;
    let {
      name,
      type,
      value,
      description,
      buttionStatus,
      buttionTitle,
      buttonColor,
      buttonText,
    } = req.body;

    if (value) {
      value = cleanS3Path(value);
    }

    // Parse JSON strings into objects if they exist
    const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

    description = parseJSON(description);
    buttionTitle = parseJSON(buttionTitle);

    const specialWhyJoinDetail =
      await SpecialWhyJoinModel.findOneAndUpdate(
        { eventId: eventId },
        {
          $set: {
            name,
            type,
            value,
            description,
            eventId,
            buttionStatus,
            buttionTitle,
            buttonColor,
            buttonText,
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

    res.status(200).json({
      success: true,
      message: "Special Event Details Updated Successfully",
      data: specialWhyJoinDetail,
    });
  }
);



const getSpecialWhyJoin = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  const specialWhyJoinDetail = await SpecialWhyJoinModel.findOne({
    eventId: eventId,
  });
  console.log("id specialWhyJoinDetail", specialWhyJoinDetail)

  if (specialWhyJoinDetail?.type === "image") {
    specialWhyJoinDetail.value = await getFullS3Url(
      specialWhyJoinDetail?.value
    );
  }

  console.log("specialWhyJoinDetail", specialWhyJoinDetail)




  if (!specialWhyJoinDetail) {
    return res.status(200).json({
      success: true,
      message: "No Special Event Found",
      data: {},
    });
  }

  res.status(200).json({
    success: true,
    message: "Annually Event Config is fetched Successfully",
    data: specialWhyJoinDetail || {},
  });
});




const getForUSerSpecialWhyJoin = catchAsyncErrors(async (req, res, next) => {
  const slug = req.params.slugId;
  const language = req.query.selectedLanguage || "en"; // default to 'en'


  const specialEventId = await specialEvent.findOne({ slug })

  const query = {
    eventId: specialEventId?._id
  }

  const specialWhyJoinDetail = await SpecialWhyJoinModel.find(query);

  const formattedData = await Promise.all(specialWhyJoinDetail?.map(async (event) => {
    const baseData = {
      ...event._doc,
      description: event?.description[language] || "",
    };
    console.log("iSIHSB", baseData)

    // Handling the "image" type condition properly
    if (baseData?.type === "image") {
      console.log("skcajsn")
      baseData.value = await getFullS3Url(baseData?.value);
      console.log("base.value", baseData.value)
    }

    // Check for buttonStatus and remove/modify button-related data accordingly
    if (!baseData.buttionStatus) {
      delete baseData.buttionTitle;
      delete baseData.buttonColor;
      delete baseData.buttonText;
    } else {
      baseData.buttionTitle = event?.buttionTitle?.[language] || "";
    }

    // Return the formatted baseData
    return baseData;
  }));

  console.log("formcnaskjdnattedData", formattedData)



  res.status(200).json({
    success: true,
    message: "Why Join Event List fetched successfully",
    data: formattedData,
  });
});


module.exports = {
  createOrUpdateSpecialWhyJoin,
  getSpecialWhyJoin,
  getForUSerSpecialWhyJoin
};