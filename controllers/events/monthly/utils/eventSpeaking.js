const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const EventSpeakingModel = require("../../../../models/events/monthly/utils/eventSpeaking");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");

//Controller to Create the Monthly Event List
const createEventSpeaking = catchAsyncErrors(async (req, res, next) => {
  let { name, sequence, content, eventId, subEventId } = req.body;
  console.log("event id",req.body)
  const { logoImage } = req.files;

  let logoImageURL;
  if (logoImage) {
    logoImageURL = logoImage[0]?.key;
  }

  const existingEventSpeaking = await EventSpeakingModel.findOne({
    name: name,
  });
  if (existingEventSpeaking) {
    return next(
      new ErrorHandler(
        "Montly  Event Speaking is Already Exists with Provided Name"
      )
    );
  }

  const monthlyEvent = await EventSpeakingModel.create({
    name: name,
    sequence: sequence,
    logoImage: logoImageURL,
    eventId: eventId,
    subEventId: subEventId,
    content: content && JSON.parse(content),
  });

  res.status(200).json({
    success: true,
    monthlyEvent,
    message: "Monthly  Event Speaking List is Created Successfully",
  });
});

// Controller To Get Monthy  Event Speaking List
const getEventSpeakingList = catchAsyncErrors(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = (page - 1) * limit;
  const subEventId = req.params.subEventId;

  const query = {
    subEventId: subEventId,
  };

  let monthlyEventSpeakingList = await EventSpeakingModel.find(query)
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 });

  const totalCount = await EventSpeakingModel.find(query).countDocuments();

  if (!monthlyEventSpeakingList) {
    return next(
      new ErrorHandler(
        "No Monthly  Event Speaking List are Found or Fetched",
        400
      )
    );
  }

  for (let SpeakingData of monthlyEventSpeakingList) {
    if (SpeakingData?.logoImage) {
      SpeakingData.logoImage = await getFullS3Url(SpeakingData.logoImage);
    }
  }

  res.status(200).json({
    success: true,
    message: "All Monthly  Event Speaking List is Fetched Successfully",
    monthlyEventSpeakingList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalMonthlyEventSpeaking: totalCount,
  });
});

// Controller To Get Single Montly Pooja Event List
const getSingleEventSpeakingList = catchAsyncErrors(
  async (req, res, next) => {
    const speakingId = req.params.speakingId;

    let existingEventSpeaking = await EventSpeakingModel.findById(
      speakingId
    ).lean();

    if (!existingEventSpeaking) {
      return new ErrorHandler(
        "Monthly  Event Speaking List Doesn't Existing or Found",
        404
      );
    }


    if (existingEventSpeaking?.logoImage) {
      existingEventSpeaking.logoImage = await getFullS3Url(
        existingEventSpeaking.logoImage
      );
    }

    res.status(200).json({
      success: true,
      message: "Monthly  Event Speaking List is Fetched Successfully",
      eventSpeakingtData: existingEventSpeaking,
    });
  }
);

//Controller To Update Monthly  Events
const updateEventSpeaking = catchAsyncErrors(async (req, res, next) => {
  const speakingId = req.params.speakingId;
  let { name, sequence, content, eventId, active, subEventId } = req.body;

  // Fetch the existing Pooja List
  const existingEventSpeaking = await EventSpeakingModel.findById(
    speakingId
  );

  if (!existingEventSpeaking) {
    return next(
      new ErrorHandler("Existing Monthly  Event Speaking is Not Found", 400)
    );
  }

  // Handle file upload if exists
  let speakingImageURL = existingEventSpeaking.logoImage;
  if (req.files && req.files.length > 0) {
    speakingImageURL = req.files[0]?.key;
  }

  // Update Pooja List Details
  if (name) existingEventSpeaking.name = name;
  if (content) existingEventSpeaking.title = JSON.parse(content);
  if (sequence) existingEventSpeaking.sequence = sequence;
  if (active) existingEventSpeaking.active = active;
  if (eventId) existingEventSpeaking.eventId = eventId;
  if (subEventId) existingEventSpeaking.subEventId = subEventId;
  if (speakingImageURL) existingEventSpeaking.logoImage = speakingImageURL;

  await existingEventSpeaking.save();

  res.status(200).json({
    success: true,
    message: "Monthly Pooja  Event Speaking is Updated Successfully",
    existingEventSpeaking,
  });
});

module.exports = {
  createEventSpeaking,
  getEventSpeakingList,
  getSingleEventSpeakingList,
  updateEventSpeaking,
};
