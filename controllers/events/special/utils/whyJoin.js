const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const { specialEvent } = require("../../../../models/events/special/list");
const { SpecialWhyJoinModel } = require("../../../../models/events/special/utils/whyJoin");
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


  if (specialWhyJoinDetail?.value) {
    specialWhyJoinDetail.value = await getFullS3Url(specialWhyJoinDetail.value);
}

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
    console.log("slug id is", slug)
    const language = req.query.language || "en"; // default to 'en'


    const specialEventId = await specialEvent.findOne({slug})
    console.log("specialEventId",specialEventId)
    const query ={
        eventId: specialEventId?._id
    }
    console.log("kndknd", query)
  
    const specialWhyJoinDetail = await SpecialWhyJoinModel.find(query);
  
    const formattedData = await Promise.all(specialWhyJoinDetail?.map(async (event) => {
      const baseData = {
        ...event._doc,
        description: event?.description?.[language] || "",
        logoImage: await getFullS3Url(event?.value),
      };
  
      if (!event.buttionStatus) {
        delete baseData.buttionTitle;
        delete baseData.buttonColor;
        delete baseData.buttonText;
      } else {
        baseData.buttionTitle = event?.buttionTitle?.[language] || "";
      }
    //   delete baseData.description
  
      return baseData;
    }));

    console.log("formattedDataformattedData",formattedData)
  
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