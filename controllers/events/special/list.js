const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { SpecialEvent : SpecialEvent } = require("../../../models/events/special/list");
const { AboutEventModel } = require("../../../models/events/special/utils/About");
const { HomeEventModel } = require("../../../models/events/special/utils/homeSlider");
const { SpecialWhyJoinModel } = require("../../../models/events/special/utils/whyJoin");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

//Controller to Create the special Event List
const createSpecialEvent = catchAsyncErrors(async (req, res, next) => {

  const {
    title,
    slug,
    name,
    links,
    sequence,
    startDateTime,
    endDateTime,
    metaTitle,
    metaDescription,
    metaKeywords,
    shortDescription,
    fullDescription,
  } = req.body;

  const existingspecialEvent = await SpecialEvent.findOne({ name, slug });

  if (existingspecialEvent) {
    return next(
      new ErrorHandler("special Event already exists with the provided name or slug")
    );
  }

  const parsedTitle = typeof title === "string" ? JSON.parse(title) : title;
  const parsedEventLocation =
    typeof shortDescription === "string" ? JSON.parse(shortDescription) : shortDescription;

  const newspecialEvent = await SpecialEvent.create({
    title: parsedTitle,
    slug,
    name,
    links,
    metaTitle,
    metaDescription,
    metaKeywords,
    startDateTime,
    endDateTime,
    sequence,
    shortDescription: parsedEventLocation,
    fullDescription: fullDescription && JSON.parse(fullDescription),
  });

  res.status(200).json({
    success: true,
    specialEvent: newspecialEvent,
    message: "special Event created successfully",
  });
});


// Controller To Get Monthy Event List
const getSpecialEventList = catchAsyncErrors(async (req, res, next) => {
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

  let specialEventList;
  if (req.query.exportData === "true") {
    specialEventList = await SpecialEvent.find(query).sort({ createdAt: -1 });
  } else {
    specialEventList = await SpecialEvent.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await SpecialEvent.find(query).countDocuments();


  
  if (!specialEventList) {
    return next(
      new ErrorHandler("No special Event List are Found or Fetched", 400)
    );
  }

  res.status(200).json({
    success: true,
    message: "All special Event List is Fetched Successfully",
    specialEventList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalspecialEvents: totalCount,
  });
});

// Controller To Get Single Montly Pooja Event List
const getSingleSpecialEventList = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const eventId = req.params.eventId;

  let existingspecialEvent = await SpecialEvent.findById(eventId).lean();

  if (!existingspecialEvent) {
    return new ErrorHandler(
      "special Event List Doesn't Existing or Found",
      404
    );
  }

  res.status(200).json({
    success: true,
    message: "special Event List is Fetched Successfully",
    specialEventData: existingspecialEvent,
  });
});

//Controller To Update Yugrishi Pooja List
const updateSpecialEvent = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  let {
    title,
    slug,
    name,
    links,
    sequence,
    startDateTime,
    endDateTime,
    metaTitle,
    metaDescription,
    metaKeywords,
    shortDescription,
    fullDescription,
    active,
  } = req.body;

  const existingspecialEvent = await SpecialEvent.findById(eventId);
  if (!existingspecialEvent) {
    return next(new ErrorHandler("Existing special List is Not Found", 400));
  }

  if (name) existingspecialEvent.name = name;
  if (title)
    existingspecialEvent.title =
      typeof title === "string" ? JSON.parse(title) : title;
  if (links)
    existingspecialEvent.links = links;
  if (active !== null && active !== undefined)
    existingspecialEvent.active = active;
  if (slug) existingspecialEvent.slug = slug;
  if (metaTitle) existingspecialEvent.metaTitle = metaTitle;
  if (metaDescription) existingspecialEvent.metaDescription = metaDescription;
  if (metaKeywords) existingspecialEvent.metaKeywords = metaKeywords;
  if (sequence) existingspecialEvent.sequence = sequence;
  if (fullDescription) existingspecialEvent.fullDescription = JSON.parse(fullDescription);
  if (shortDescription)
    existingspecialEvent.shortDescription =
      typeof shortDescription === "string"
        ? JSON.parse(shortDescription)
        : shortDescription;
  if (startDateTime) existingspecialEvent.startDateTime = startDateTime;
  if (endDateTime) existingspecialEvent.endDateTime = endDateTime;

  await existingspecialEvent.save();

  res.status(200).json({
    success: true,
    message: " List is Updated Successfully",
    existingspecialEvent,
  });
});



//For User End
const getSpecialEventListForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";

    const query = { active: true };

    const specialEventList = await SpecialEvent.find(query).sort({sequence: 1});

    if (!specialEventList) {
      return next(
        new ErrorHandler("NO special Events is Found or Fetched", 404)
      );
    }

    const formattedData = specialEventList.map((event) => {
      return {
        ...event._doc,
        title: event?.title?.[language] || "",
        shortDescription: event?.shortDescription?.[language] || "",
      };
    });
    
   

    res.status(200).json({
      success: true,
      message: "All special Event List is Fetched Successfully",
      data: formattedData,
    });
  }
);




const getSingleSpecialEventForUser = catchAsyncErrors(
  async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage || "en";
    const slug = req.params.slug;


    // Special Event Main
    const specialEvent = await SpecialEvent.findOne({slug})

    const existingSpecialEventData = {
      ...specialEvent._doc,
      title: specialEvent?.title && 
        specialEvent.title?.[selectedLanguage]
          ? specialEvent.title?.[selectedLanguage]
          : "",
      shortDescription:
        specialEvent?.shortDescription &&
          specialEvent.shortDescription?.[selectedLanguage]
          ? specialEvent.shortDescription?.[selectedLanguage]
          : "",
      fullDescription:
        specialEvent?.fullDescription &&
          specialEvent.fullDescription?.[selectedLanguage]
          ? specialEvent.fullDescription?.[selectedLanguage]
          : "",
    }

    if (!existingSpecialEventData) {
      return next(
        new ErrorHandler("NO special Events is Found or Fetched", 404)
      );
    }

    res.status(200).json({
      success: true,
      message: "All special Event List is Fetched Successfully",
      data: existingSpecialEventData,

    });
  }
);




module.exports = {
  createSpecialEvent,
  getSpecialEventList,
  getSingleSpecialEventList,
  updateSpecialEvent,
  getSpecialEventListForUser,
  getSingleSpecialEventForUser
};
