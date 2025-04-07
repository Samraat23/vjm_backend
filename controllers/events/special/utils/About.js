const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const { specialEvent: SpecialEvent }= require("../../../../models/events/special/list")
const { AboutEventModel } = require("../../../../models/events/special/utils/About");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");

//Controller to Create the About Event List
const createAboutEvent = catchAsyncErrors(async (req, res, next) => {
  let { name, sequence, active, title, subTitle, description, quotes, imageAlignment, isCenterAligned, positon, eventId } = req.body;

  let sideImageURL;

  if (req.files) {
    const { sideImage } = req.files;
    if (sideImage) {
      sideImageURL = sideImage[0]?.key;
    }
  }

  // Only parse if data is string
  if (typeof subTitle === "string") {
    try {
      subTitle = JSON.parse(subTitle);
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

  if (typeof quotes === "string") {
    try {
      quotes = JSON.parse(quotes);
    } catch (err) {
      return next(new ErrorHandler("Invalid JSON in date"));
    }
  }

  const existingAboutEvent = await AboutEventModel.findOne({ name });
  if (existingAboutEvent) {
    return next(new ErrorHandler("Event already exists with provided name"));
  }

  const aboutEvent = await AboutEventModel.create({
    name,
    sideImage: sideImageURL,
    sequence,
    eventId,
    active,
    title,
    description,
    subTitle,
    quotes,
    imageAlignment,
    isCenterAligned,
    positon
  });

  res.status(200).json({
    success: true,
    aboutEvent,
    message: "About Section List is Created Successfully",
  });
});


// Controller To Get About Event List
const getAboutEventList = catchAsyncErrors(async (req, res, next) => {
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

  let aboutEventList;
  if (req.query.exportData === "true") {
    aboutEventList = await AboutEventModel.find(query).sort({
      createdAt: -1,
    });
  } else {
    aboutEventList = await AboutEventModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await AboutEventModel.find(query).countDocuments();

  if (!aboutEventList) {
    return next(
      new ErrorHandler("No About Event List are Found or Fetched", 400)
    );
  }

  for (let AboutData of aboutEventList) {
    if (AboutData?.sideImage) {
      AboutData.sideImage = await getFullS3Url(AboutData.sideImage);
    }
  }

  res.status(200).json({
    success: true,
    message: "All About Event List is Fetched Successfully",
    aboutEventList: aboutEventList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalAboutEvents: totalCount,
  });
});

// Controller To Get Single About Event
const getSingleAboutEvent = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const aboutId = req.params.aboutId;

  let existingAboutEvent = await AboutEventModel.findById(aboutId).lean();

  if (!existingAboutEvent) {
    return next(new ErrorHandler("About Event Doesn't Exist or Found", 404));
  }

  if (existingAboutEvent?.aboutImage) {
    existingAboutEvent.aboutImage = await getFullS3Url(
      existingAboutEvent.aboutImage
    );
  }

  res.status(200).json({
    success: true,
    message: "About Event is Fetched Successfully",
    aboutEventData: existingAboutEvent,
  });
});

//Controller To Update About Event
const updateAboutEvent = catchAsyncErrors(async (req, res, next) => {
  const aboutId = req.params.aboutId;
  let {
    name,
    sequence,
    eventId,
    active,
    title,
    description,
    subTitle,
    quotes,
    imageAlignment,
    isCenterAligned,
    position
  } = req.body;
  

  const existingAboutEvent = await AboutEventModel.findById(aboutId);
  if (!existingAboutEvent) {
    return next(new ErrorHandler("Existing About Event is Not Found", 400));
  }

  // Handle file upload if exists
  let sideImageURL = existingAboutEvent.sideImage;
  if (req.files && req.files.length > 0) {
    sideImageURL = req.files[0]?.key;
  }

  if (name) existingAboutEvent.name = name;
  if (sequence) existingAboutEvent.sequence = sequence;
  if (eventId) existingAboutEvent.eventId = eventId;
  if (active !== null && active !== undefined)
    existingAboutEvent.active = active;
  if (sideImageURL) existingAboutEvent.sideImage = sideImageURL;

  // Safely parse or assign values
  if (title) {
    existingAboutEvent.title =
      typeof title === "string" ? JSON.parse(title) : title;
  }
  if (description) {
    existingAboutEvent.description =
      typeof description === "string" ? JSON.parse(description) : description;
  }
  if (subTitle) {
    existingAboutEvent.subTitle =
      typeof subTitle === "string" ? JSON.parse(subTitle) : subTitle;
  }
  if (quotes) {
    existingAboutEvent.date =
      typeof quotes === "string" ? JSON.parse(quotes) : quotes;
  }
  if(imageAlignment){
    existingAboutEvent.imageAlignment = imageAlignment;
  }
  if(isCenterAligned){
    existingAboutEvent.isCenterAligned = isCenterAligned;
  }
  if(position){
    existingAboutEvent.position = position;
  }

  await existingAboutEvent.save();

  res.status(200).json({
    success: true,
    message: "About Event is Updated Successfully",
    aboutEvent: existingAboutEvent,
  });
});

const getUserAboutEvent = catchAsyncErrors(async (req, res, next) => {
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

  const abouts = await AboutEventModel.find(query).lean();

  console.log("abouts are:", abouts);

  if (!abouts) {
    return next(new ErrorHandler("NO About is Found or Fetched", 404));
  }

  const formattedAbout = await Promise.all(
    abouts?.map(async (about) => {
      console.log("The about value is:", about);
      const formattedData = {
        ...about,
        sideImage: about?.sideImage
          ? await getFullS3Url(about?.aboutImage)
          : undefined,
        title: about?.title[selectedLanguage] || "",
        description: about?.description[selectedLanguage] || "",
        
      };
      return formattedData;
    })
  );

  res.status(200).json({
    success: true,
    message: "Abouts fetched for User Succesfully",
    Abouts: formattedAbout,
  });
});

module.exports = {
  createAboutEvent,
  getAboutEventList,
  getSingleAboutEvent,
  updateAboutEvent,
  getUserAboutEvent,
};
