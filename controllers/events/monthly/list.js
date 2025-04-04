const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { MonthlyEvent } = require("../../../models/events/monthly/list");
const ErrorHandler = require("../../../utils/errorHandler");

//Controller to Create the Monthly Event List
const createMonthlyEvent = catchAsyncErrors(async (req, res, next) => {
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
  } = req.body;


  

  const existingMonthlyEvent = await MonthlyEvent.findOne({
    name: name,
    slug: slug,
  });
  if (existingMonthlyEvent) {
    return next(
      new ErrorHandler(
        "Montly Event is Already Exists with Provided Name or Slug"
      )
    );
  }
  
  const monthlyEvent = await MonthlyEvent.create({
    title: title && JSON.parse(title),
    slug: slug,
    name: name,
    shortDescription: shortDescription,
    metaTitle: metaTitle,
    metaDescription: metaDescription,
    metaKeywords: metaKeywords,
    startDateTime: startDateTime,
    endDateTime: endDateTime,
    sequence: sequence,
    eventLocation: eventLocation && JSON.parse(eventLocation),
  });

  res.status(200).json({
    success: true,
    monthlyEvent,
    message: "Monthly Event List is Created Successfully",
  });
});

// Controller To Get Monthy Event List
const getMonthlyEventList = catchAsyncErrors(async (req, res, next) => {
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

  let monthlyEventList;
  if (req.query.exportData === "true") {
    monthlyEventList = await MonthlyEvent.find(query).sort({ createdAt: -1 });
  } else {
    monthlyEventList = await MonthlyEvent.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await MonthlyEvent.find(query).countDocuments();


  
  if (!monthlyEventList) {
    return next(
      new ErrorHandler("No Monthly Event List are Found or Fetched", 400)
    );
  }

  res.status(200).json({
    success: true,
    message: "All Monthly Event List is Fetched Successfully",
    monthlyEventList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalMonthlyEvents: totalCount,
  });
});

// Controller To Get Single Montly Pooja Event List
const getSingleMonthlyEventList = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const eventId = req.params.eventId;

  let existingMonthlyEvent = await MonthlyEvent.findById(eventId).lean();

  if (!existingMonthlyEvent) {
    return new ErrorHandler(
      "Monthly Event List Doesn't Existing or Found",
      404
    );
  }

  res.status(200).json({
    success: true,
    message: "Monthly Event List is Fetched Successfully",
    monthlyEventData: existingMonthlyEvent,
  });
});

//Controller To Update Yugrishi Pooja List
const updateMonthlyEvent = catchAsyncErrors(async (req, res, next) => {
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

  // Fetch the existing Pooja List
  const existingMonthlyEvent = await MonthlyEvent.findById(eventId);
  if (!existingMonthlyEvent) {
    return next(new ErrorHandler("Existing Pooja List is Not Found", 400));
  }

  // Update Pooja List Details
  if (name) existingMonthlyEvent.name = name;
  if (title) existingMonthlyEvent.title = JSON.parse(title);
  if (shortDescription)
    existingMonthlyEvent.shortDescription = shortDescription;
  if (active !== null && active !== undefined)
    existingMonthlyEvent.active = active;
  if (slug) existingMonthlyEvent.slug = slug;
  if (metaTitle) existingMonthlyEvent.metaTitle = metaTitle;
  if (metaDescription) existingMonthlyEvent.metaDescription = metaDescription;
  if (metaKeywords) existingMonthlyEvent.metaKeywords = metaKeywords;
  if (sequence) existingMonthlyEvent.sequence = sequence;
  if (eventLocation)
    existingMonthlyEvent.eventLocation = JSON.parse(eventLocation);
  if (startDateTime) existingMonthlyEvent.startDateTime = startDateTime;
  if (endDateTime) existingMonthlyEvent.endDateTime = endDateTime;

  await existingMonthlyEvent.save();

  res.status(200).json({
    success: true,
    message: "Yugrishi Pooja List is Updated Successfully",
    existingMonthlyEvent,
  });
});


//For User End
const getMonthlyEventListForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";

    const query = { active: true };

    const monthlyEventList = await MonthlyEvent.find(query).sort({sequence: 1});

    if (!monthlyEventList) {
      return next(
        new ErrorHandler("NO Monthly Events is Found or Fetched", 404)
      );
    }

    const formattedData = monthlyEventList.map((event) => {
      return {
        ...event._doc,
        title: event.title[language],
        eventLocation: event.eventLocation[language],
      };
    });
   

    res.status(200).json({
      success: true,
      message: "All Monthly Event List is Fetched Successfully",
      data: formattedData,
    });
  }
);

module.exports = {
  createMonthlyEvent,
  getMonthlyEventList,
  getSingleMonthlyEventList,
  updateMonthlyEvent,
  getMonthlyEventListForUser,
};
