const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const { specialEvent: SpecialEvent }= require("../../../../models/events/special/list")
const { HomeEventModel } = require("../../../../models/events/special/utils/homeSlider");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");

//Controller to Create the Slider Event List
const createSliderEvent = catchAsyncErrors(async (req, res, next) => {
  let { name, sequence, active, title, description, date, location, time, eventId } = req.body;

  let sliderImageURL;

  if (req.files) {
    const { sliderImage } = req.files;
    if (sliderImage) {
      sliderImageURL = sliderImage[0]?.key;
    }
  }

  // Only parse if data is string
  if (typeof location === "string") {
    try {
      location = JSON.parse(location);
    } catch (err) {
      return next(new ErrorHandler("Invalid JSON in location"));
    }
  }

  if (typeof description === "string") {
    try {
      description = JSON.parse(description);
    } catch (err) {
      return next(new ErrorHandler("Invalid JSON in description"));
    }
  }

  if (typeof title === "string") {
    try {
      title = JSON.parse(title);
    } catch (err) {
      return next(new ErrorHandler("Invalid JSON in title"));
    }
  }

  if (typeof date === "string") {
    try {
      date = JSON.parse(date);
    } catch (err) {
      return next(new ErrorHandler("Invalid JSON in date"));
    }
  }

  const existingSliderEvent = await HomeEventModel.findOne({ name });
  if (existingSliderEvent) {
    return next(new ErrorHandler("Slider Event already exists with provided name"));
  }

  const sliderEvent = await HomeEventModel.create({
    name,
    sliderImage: sliderImageURL,
    sequence,
    eventId,
    active,
    title,
    description,
    date,
    location,
    time,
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
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

  const skip = (page - 1) * limit;

  let query = {};
  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let sliderEventList;
  if (req.query.exportData === "true") {
    sliderEventList = await HomeEventModel.find(query).sort({
      createdAt: -1,
    });
  } else {
    sliderEventList = await HomeEventModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await HomeEventModel.find(query).countDocuments();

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

  let existingSliderEvent = await HomeEventModel.findById(sliderId).lean();

  if (!existingSliderEvent) {
    return next(new ErrorHandler("Slider Event Doesn't Exist or Found", 404));
  }

  if (existingSliderEvent?.sliderImage) {
    existingSliderEvent.sliderImage = await getFullS3Url(
      existingSliderEvent.sliderImage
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
  let { name, sequence, eventId, active, title, description, date, location, time } = req.body;

  const existingSliderEvent = await HomeEventModel.findById(sliderId);
  if (!existingSliderEvent) {
    return next(new ErrorHandler("Existing Slider Event is Not Found", 400));
  }

  // Handle file upload if exists
  let sliderImageURL = existingSliderEvent.sliderImage;
  if (req.files && req.files.length > 0) {
    sliderImageURL = req.files[0]?.key;
  }

  if (name) existingSliderEvent.name = name;
  if (sequence) existingSliderEvent.sequence = sequence;
  if (eventId) existingSliderEvent.eventId = eventId;
  if (active !== null && active !== undefined)
    existingSliderEvent.active = active;
  if (sliderImageURL) existingSliderEvent.sliderImage = sliderImageURL;

  // Safely parse or assign values
  if (title) {
    existingSliderEvent.title =
      typeof title === "string" ? JSON.parse(title) : title;
  }
  if (description) {
    existingSliderEvent.description =
      typeof description === "string" ? JSON.parse(description) : description;
  }
  if (location) {
    existingSliderEvent.location =
      typeof location === "string" ? JSON.parse(location) : location;
  }
  if (date) {
    existingSliderEvent.date =
      typeof date === "string" ? JSON.parse(date) : date;
  }
  if (time) {
    existingSliderEvent.time = time;
  }

  await existingSliderEvent.save();

  res.status(200).json({
    success: true,
    message: "Slider Event is Updated Successfully",
    sliderEvent: existingSliderEvent,
  });
});

const getUserSliderEvent = catchAsyncErrors(async (req, res, next) => {
  const slug = req.params.slug;

  const existingSpecialEvent = await SpecialEvent.findOne({ slug: slug });
  console.log("The existing Event Value is:", existingSpecialEvent);

  if (!existingSpecialEvent) {
    return next(
      new ErrorHandler("No Special Event is Found with the Provided slug"),
      404
    );
  }

  const selectedLanguage = req.query.selectedLanguage || "en";
  // const evendId = "6606fcd02e4a5f10a57fa7b1"

  const query = {
    eventId: existingSpecialEvent._id,
    active: true,
  };
  console.log("The query value is:", query);

  const sliders = await HomeEventModel.find(query).lean();

  console.log("sliders are:", sliders);

  if (!sliders) {
    return next(new ErrorHandler("NO Slider is Found or Fetched", 404));
  }

  const formattedSlider = await Promise.all(
    sliders?.map(async (slider) => {
      console.log("The slider value is:", slider);
      const formattedData = {
        ...slider,
        sliderImage: slider?.sliderImage
          ? await getFullS3Url(slider?.sliderImage)
          : undefined,
        title: slider?.title[selectedLanguage] || "",
        description: slider?.description[selectedLanguage] || "",
        date: slider?.date[selectedLanguage] || "",
        location: {
          Address: slider?.location?.Address[selectedLanguage] || "",
          city: slider?.location?.city[selectedLanguage] || "",
        },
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

module.exports = {
  createSliderEvent,
  getSliderEventList,
  getSingleSliderEvent,
  updateSliderEvent,
  getUserSliderEvent,
};
