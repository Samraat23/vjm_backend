const { MonthlyEvent } = require("@models/events/monthly/list");
const { SliderEventModel } = require("@models/events/monthly/utils/slider");
const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

//Controller to Create the Slider Event List
const createSliderEvent = catchAsyncErrors(async (req, res, next) => {
  let { name, sequence, eventId, active, title } = req.body;
  
  let sliderImageURL;
  let appImageURL;
  let webAppImageURL;
  if (req.files) {
    const { sliderImage, appImage, webAppImage } = req.files;

    if (sliderImage) {
      sliderImageURL = sliderImage[0]?.key;
    }
    if (appImage) {
      appImageURL = appImage[0]?.key;
    }
    if (webAppImage) {
      webAppImageURL = webAppImage[0]?.key;
    }
  }


  console.log("sliderImage, appImage, webAppImage", sliderImageURL, appImageURL, webAppImageURL)



  const existingSliderEvent = await SliderEventModel.findOne({
    name: name,
  });
  if (existingSliderEvent) {
    return next(
      new ErrorHandler("Slider Event is Already Exists with Provided Name")
    );
  }

  const sliderEvent = await SliderEventModel.create({
    name: name,
    sliderImage: sliderImageURL,
    appImage: appImageURL,
    webAppImage: webAppImageURL,
    sequence: sequence,
    eventId: eventId,
    active: active,
    title: title && JSON.parse(title),
  });

  res.status(200).json({
    success: true,
    sliderEvent,
    message: "Slider Event List is Created Successfully",
  });
});

// Controller To Get Slider Event List
const getSliderEventList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const eventId = req.params.eventId;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

  const skip = (page - 1) * limit;

  let query = {
    eventId: eventId,
  };
  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let sliderEventList;
  if (req.query.exportData === "true") {
    sliderEventList = await SliderEventModel.find(query).sort({
      createdAt: -1,
    });
  } else {
    sliderEventList = await SliderEventModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await SliderEventModel.find(query).countDocuments();

  if (!sliderEventList) {
    return next(
      new ErrorHandler("No Slider Event List are Found or Fetched", 400)
    );
  }

  for (let SliderData of sliderEventList) {
    if (SliderData?.sliderImage) {
      SliderData.sliderImage = await getFullS3Url(SliderData.sliderImage);
    }
  }

  for (let SliderData of sliderEventList) {
    if (SliderData?.appImage) {
      SliderData.appImage = await getFullS3Url(SliderData.appImage);
    }
  }

  for (let SliderData of sliderEventList) {
    if (SliderData?.webAppImage) {
      SliderData.webAppImage = await getFullS3Url(SliderData.webAppImage);
    }
  }

  res.status(200).json({
    success: true,
    message: "All Slider Event List is Fetched Successfully",
    sliderEventList: sliderEventList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalSliderEvents: totalCount,
  });
});

// Controller To Get Single Slider Event
const getSingleSliderEvent = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const sliderId = req.params.sliderId;

  let existingSliderEvent = await SliderEventModel.findById(sliderId).lean();

  if (!existingSliderEvent) {
    return next(new ErrorHandler("Slider Event Doesn't Exist or Found", 404));
  }

  if (existingSliderEvent?.sliderImage) {
    existingSliderEvent.sliderImage = await getFullS3Url(
      existingSliderEvent.sliderImage
    );
  }

  if (existingSliderEvent?.appImage) {
    existingSliderEvent.appImage = await getFullS3Url(
      existingSliderEvent.appImage
    );
  }

  if (existingSliderEvent?.webAppImage) {
    existingSliderEvent.webAppImage = await getFullS3Url(
      existingSliderEvent.webAppImage
    );
  }

  res.status(200).json({
    success: true,
    message: "Slider Event is Fetched Successfully",
    sliderEventData: existingSliderEvent,
  });
});

//Controller To Update Slider Event
const updateSliderEvent = catchAsyncErrors(async (req, res, next) => {
  const sliderId = req.params.sliderId;
  let { name, sequence, eventId, active, title } = req.body;

  const existingSliderEvent = await SliderEventModel.findById(sliderId);
  if (!existingSliderEvent) {
    return next(new ErrorHandler("Existing Slider Event is Not Found", 400));
  }



  if (req.files) {
    const { sliderImage, appImage, webAppImage } = req.files;
    
    if (sliderImage) {
      existingSliderEvent.sliderImage = sliderImage[0]?.key;
    }
    if (appImage) {
      existingSliderEvent.appImage = appImage[0]?.key;
    }
    if (webAppImage) {
      existingSliderEvent.webAppImage = webAppImage[0]?.key;
    }
  }

  // Update Slider Event Details
  if (name) existingSliderEvent.name = name;
  if (sequence) existingSliderEvent.sequence = sequence;
  if (eventId) existingSliderEvent.eventId = eventId;
  if (active !== null && active !== undefined)
    existingSliderEvent.active = active;
 
  if (title) existingSliderEvent.title = JSON.parse(title);

  await existingSliderEvent.save();

  res.status(200).json({
    success: true,
    message: "Slider Event is Updated Successfully",
    sliderEvent: existingSliderEvent,
  });
});

const getUserSliderEvent = catchAsyncErrors(async (req, res, next) => {
  const slug = req.params.slug;

  const existingMonthlyEvent = await MonthlyEvent.findOne({ slug: slug });

  if (!existingMonthlyEvent) {
    return next(
      new ErrorHandler("No Monthly Event is Found with the Provided slug"),
      404
    );
  }

  const selectedLanguage = req.query.selectedLanguage || "en";
  // const evendId = "67ecc794d5397fca82dad310"

  const query = {
    eventId: existingMonthlyEvent?._id,
    active: true,
  };

  const sliders = await SliderEventModel.find(query).lean();

  if (!sliders) {
    return next(new ErrorHandler("NO Slider is Found or Fetched", 404));
  }

  const formattedSlider = await Promise.all(
    sliders?.map(async (slider) => {
      const formattedData = {
        ...slider,
        sliderImage: slider?.sliderImage
          ? await getFullS3Url(slider?.sliderImage)
          : undefined,
          appImage: slider?.appImage
          ? await getFullS3Url(slider?.appImage)
          : undefined,
          webAppImage: slider?.webAppImage
          ? await getFullS3Url(slider?.webAppImage)
          : undefined,
        title: slider?.title[selectedLanguage] || "",
      };
      return formattedData;
    })
  );

  res.status(200).json({
    success: true,
    message: "Sliders fetched for User Succesfully",
    Sliders: formattedSlider,
  });
});


const deleteSliderEvent = catchAsyncErrors(async (req, res, next) => {
  const sliderId = req.params.id;

  console.log("sliderID", sliderId)
  // Check if the sliderId is a valid ObjectId

  const existingSliderEvent = await SliderEventModel.findById(sliderId);


  if (!existingSliderEvent) {
    return next(new ErrorHandler("No  Event Slider found", 404));
  }

  await existingSliderEvent.deleteOne();

  res.status(200).json({
    success: true,
    massage: "Slider Deleted Succefully",
  });
});

module.exports = {
  createSliderEvent,
  getSliderEventList,
  getSingleSliderEvent,
  updateSliderEvent,
  getUserSliderEvent,
  deleteSliderEvent
};
