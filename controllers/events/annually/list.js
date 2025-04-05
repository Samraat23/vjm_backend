const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { annuallyEvent : AnnuallyEvent } = require("../../../models/events/annually/list");
const ErrorHandler = require("../../../utils/errorHandler");

//Controller to Create the Annually Event List
const createAnnuallyEvent = catchAsyncErrors(async (req, res, next) => {
  console.log("Annually Event List Body", req.body);

  const {
    title,
    slug,
    name,
    shortDescription,
    sequence,
    startDateTime,
    endDateTime,
    metaTitle,
    metaDescription,
    metaKeywords,
    eventLocation,
  } = req.body;

  const existingAnnuallyEvent = await AnnuallyEvent.findOne({ name, slug });

  if (existingAnnuallyEvent) {
    return next(
      new ErrorHandler("Annually Event already exists with the provided name or slug")
    );
  }

  const parsedTitle = typeof title === "string" ? JSON.parse(title) : title;
  const parsedEventLocation =
    typeof eventLocation === "string" ? JSON.parse(eventLocation) : eventLocation;

  const newAnnuallyEvent = await AnnuallyEvent.create({
    title: parsedTitle,
    slug,
    name,
    shortDescription,
    metaTitle,
    metaDescription,
    metaKeywords,
    startDateTime,
    endDateTime,
    sequence,
    eventLocation: parsedEventLocation,
  });

  res.status(200).json({
    success: true,
    AnnuallyEvent: newAnnuallyEvent,
    message: "Annually Event created successfully",
  });
});


// Controller To Get Monthy Event List
const getAnnuallyEventList = catchAsyncErrors(async (req, res, next) => {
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

  let AnnuallyEventList;
  if (req.query.exportData === "true") {
    AnnuallyEventList = await AnnuallyEvent.find(query).sort({ createdAt: -1 });
  } else {
    AnnuallyEventList = await AnnuallyEvent.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await AnnuallyEvent.find(query).countDocuments();


  
  if (!AnnuallyEventList) {
    return next(
      new ErrorHandler("No Annually Event List are Found or Fetched", 400)
    );
  }

  res.status(200).json({
    success: true,
    message: "All Annually Event List is Fetched Successfully",
    AnnuallyEventList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalAnnuallyEvents: totalCount,
  });
});

// Controller To Get Single Montly Pooja Event List
const getSingleAnnuallyEventList = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const eventId = req.params.eventId;

  let existingAnnuallyEvent = await AnnuallyEvent.findById(eventId).lean();

  if (!existingAnnuallyEvent) {
    return new ErrorHandler(
      "Annually Event List Doesn't Existing or Found",
      404
    );
  }

  res.status(200).json({
    success: true,
    message: "Annually Event List is Fetched Successfully",
    AnnuallyEventData: existingAnnuallyEvent,
  });
});

//Controller To Update Yugrishi Pooja List
const updateAnnuallyEvent = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  let {
    title,
    slug,
    name,
    shortDescription,
    sequence,
    startDateTime,
    endDateTime,
    metaTitle,
    metaDescription,
    metaKeywords,
    eventLocation,
    active,
  } = req.body;

  const existingAnnuallyEvent = await AnnuallyEvent.findById(eventId);
  if (!existingAnnuallyEvent) {
    return next(new ErrorHandler("Existing Pooja List is Not Found", 400));
  }

  if (name) existingAnnuallyEvent.name = name;
  if (title)
    existingAnnuallyEvent.title =
      typeof title === "string" ? JSON.parse(title) : title;
  if (shortDescription)
    existingAnnuallyEvent.shortDescription = shortDescription;
  if (active !== null && active !== undefined)
    existingAnnuallyEvent.active = active;
  if (slug) existingAnnuallyEvent.slug = slug;
  if (metaTitle) existingAnnuallyEvent.metaTitle = metaTitle;
  if (metaDescription) existingAnnuallyEvent.metaDescription = metaDescription;
  if (metaKeywords) existingAnnuallyEvent.metaKeywords = metaKeywords;
  if (sequence) existingAnnuallyEvent.sequence = sequence;
  if (eventLocation)
    existingAnnuallyEvent.eventLocation =
      typeof eventLocation === "string"
        ? JSON.parse(eventLocation)
        : eventLocation;
  if (startDateTime) existingAnnuallyEvent.startDateTime = startDateTime;
  if (endDateTime) existingAnnuallyEvent.endDateTime = endDateTime;

  await existingAnnuallyEvent.save();

  res.status(200).json({
    success: true,
    message: "Yugrishi Pooja List is Updated Successfully",
    existingAnnuallyEvent,
  });
});



//For User End
const getAnnuallyEventListForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";

    const query = { active: true };

    const AnnuallyEventList = await AnnuallyEvent.find(query).sort({sequence: 1});

    if (!AnnuallyEventList) {
      return next(
        new ErrorHandler("NO Annually Events is Found or Fetched", 404)
      );
    }

    const formattedData = AnnuallyEventList.map((event) => {
      return {
        ...event._doc,
        title: event.title[language],
        eventLocation: event.eventLocation[language],
      };
    });
   

    res.status(200).json({
      success: true,
      message: "All Annually Event List is Fetched Successfully",
      data: formattedData,
    });
  }
);

module.exports = {
  createAnnuallyEvent,
  getAnnuallyEventList,
  getSingleAnnuallyEventList,
  updateAnnuallyEvent,
  getAnnuallyEventListForUser,
};
