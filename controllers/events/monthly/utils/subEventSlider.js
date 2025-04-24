const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const {
  SliderSubEventModel,
} = require("@models/events/monthly/utils/subEventSlider");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

//Controller to Create the Slider Sub Event List
const createSliderSubEvent = catchAsyncErrors(async (req, res, next) => {
  let { name, sequence, eventId, subEventId } = req.body;

  let sliderImageURL;
  let appImageURL;
  let webMobImageURL;

  if (req.files) {
    const { sliderImage, appImage, webMobImage } = req.files;

    if (sliderImage) {
      sliderImageURL = sliderImage[0]?.key;
    }
    if (appImage) {
      appImageURL = appImage[0]?.key;
    }
    if (webMobImage) {
      webMobImageURL = webMobImage[0]?.key;
    }
  }

  console.log("sliderImage, appImage, webMobImage", sliderImageURL, appImageURL, webMobImageURL)

  const existingSliderSubEvent = await SliderSubEventModel.findOne({
    name: name,
  });
  if (existingSliderSubEvent) {
    return next(
      new ErrorHandler("Slider Event is Already Exists with Provided Name")
    );
  }

  const sliderSubEvent = await SliderSubEventModel.create({
    name: name,
    sliderImage: sliderImageURL,
    appImage: appImageURL,
    webMobImage: webMobImageURL,
    sequence: sequence,
    eventId: eventId,
    subEventId: subEventId,
  });

  res.status(200).json({
    success: true,
    sliderSubEvent,
    message: "Slider Sub Event List is Created Successfully",
  });
});

// Controller To Get Slider Sub Event List
const getSliderSubEventList = catchAsyncErrors(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = (page - 1) * limit;

  const subEventId = req.params.subEventId;
  const query = {
    subEventId: subEventId,
  };

  let sliderSubEventList = await SliderSubEventModel.find(query)
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 });

  const totalCount = await SliderSubEventModel.find(query).countDocuments();

  if (!sliderSubEventList) {
    return next(
      new ErrorHandler("No Slider Sub Event List are Found or Fetched", 400)
    );
  }

  for (let SliderData of sliderSubEventList) {
    if (SliderData?.sliderImage) {
      SliderData.sliderImage = await getFullS3Url(SliderData.sliderImage);
    }
  }

  for (let SliderData of sliderSubEventList) {
    if (SliderData?.appImage) {
      SliderData.appImage = await getFullS3Url(SliderData.appImage);
    }
  }

  for (let SliderData of sliderSubEventList) {
    if (SliderData?.webMobImage) {
      SliderData.webMobImage = await getFullS3Url(SliderData.webMobImage);
    }
  }

  res.status(200).json({
    success: true,
    message: "All Slider Sub Event List is Fetched Successfully",
    sliderSubEventList: sliderSubEventList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalSliderSubEvents: totalCount,
  });
});

// Controller To Get Single Slider Event
const getSingleSliderSubEvent = catchAsyncErrors(async (req, res, next) => {
  const sliderId = req.params.sliderId;

  let existingSliderSubEvent = await SliderSubEventModel.findById(
    sliderId
  ).lean();

  if (!existingSliderSubEvent) {
    return next(new ErrorHandler("Slider Event Doesn't Exist or Found", 404));
  }

  if (existingSliderSubEvent?.sliderImage) {
    existingSliderSubEvent.sliderImage = await getFullS3Url(
      existingSliderSubEvent.sliderImage
    );
  }

  if (existingSliderSubEvent?.appImage) {
    existingSliderSubEvent.appImage = await getFullS3Url(
      existingSliderSubEvent.appImage
    );
  }

  if (existingSliderSubEvent?.webMobImage) {
    existingSliderSubEvent.webMobImage = await getFullS3Url(
      existingSliderSubEvent.webMobImage
    );
  }

  res.status(200).json({
    success: true,
    message: "Slider Sub Event is Fetched Successfully",
    sliderSubEventData: existingSliderSubEvent,
  });
});

//Controller To Update Slider Sub Event
const updateSliderSubEvent = catchAsyncErrors(async (req, res, next) => {
  const sliderId = req.params.sliderId;
  let { name, sequence, subEventId, active, eventId } = req.body;

  const existingSliderSubEvent = await SliderSubEventModel.findById(sliderId);
  if (!existingSliderSubEvent) {
    return next(new ErrorHandler("Existing Slider Event is Not Found", 400));
  }

  // Handle file upload if exists
  let sliderImageURL = existingSliderSubEvent.sliderImage;
  let appImageURL = existingSliderSubEvent.appImage;
  let webMobImageURL = existingSliderSubEvent.webMobImage;
  
  if (req.files) {
    const { sliderImage, appImage, webMobImage } = req.files;
    
    if (sliderImage) {
      existingSliderSubEvent.sliderImage = sliderImage[0]?.key;
    }
    if (appImage) {
      existingSliderSubEvent.appImage = appImage[0]?.key;
    }
    if (webMobImage) {
      existingSliderSubEvent.webMobImage = webMobImage[0]?.key;
    }
  }

  // Update Slider Event Details
  if (name) existingSliderSubEvent.name = name;
  if (sequence) existingSliderSubEvent.sequence = sequence;
  if (subEventId) existingSliderSubEvent.subEventId = subEventId;
  if (eventId) existingSliderSubEvent.eventId = eventId;
  if (active !== null && active !== undefined)
    existingSliderSubEvent.active = active;

  await existingSliderSubEvent.save();

  res.status(200).json({
    success: true,
    message: "Slider Sub Event is Updated Successfully",
    sliderEvent: existingSliderSubEvent,
  });
});


const deleteSliderSubEvent = catchAsyncErrors(async (req, res, next) => {
  const sliderId = req.params.id;

  console.log("sliderID", sliderId)
  // Check if the sliderId is a valid ObjectId

  const existingSliderSubEvent = await SliderSubEventModel.findById(sliderId);


  if (!existingSliderSubEvent) {
    return next(new ErrorHandler("No Sub Event Slider found", 404));
  }

  await existingSliderSubEvent.deleteOne();

  res.status(200).json({
    success: true,
    massage: "Slider Deleted Succefully",
  });
});

module.exports = {
  createSliderSubEvent,
  getSliderSubEventList,
  getSingleSliderSubEvent,
  updateSliderSubEvent,
  deleteSliderSubEvent
};