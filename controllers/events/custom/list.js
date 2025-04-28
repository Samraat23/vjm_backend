const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const { CustomEventModel } = require("@models/events/custom/list");
const ErrorHandler = require("@utils/errorHandler");

//Controller to Create the Custom Event List
const createCustomEvent = catchAsyncErrors(async (req, res, next) => {
  let {
    title,
    slug,
    name,
    sequence,
    eventType,
    metaTitle,
    metaDescription,
    metaKeywords,
  } = req.body;

  const existingCustomEvent = await CustomEventModel.findOne({ name, slug });

  if (existingCustomEvent) {
    return next(
      new ErrorHandler(
        "Custom Event already exists with the provided name or slug"
      )
    );
  }

  if (title) {
    title = JSON.parse(title);
  }

  const newCustomEvent = await CustomEventModel.create({
    title,
    slug,
    name,
    metaTitle,
    eventType,
    metaDescription,
    metaKeywords,
    sequence,
  });

  res.status(200).json({
    success: true,
    CustomEvent: newCustomEvent,
    message: "Custom Event is Created Successfully",
  });
});

// Controller To Get Custom List
const getCustomEventList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const eventType = req.query.eventType || "annually";

  const skip = (page - 1) * limit;

  let query = {
    eventType: eventType,
  };
  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let customEventList;
  if (req.query.exportData === "true") {
    customEventList = await CustomEventModel.find(query).sort({
      createdAt: -1,
    });
  } else {
    customEventList = await CustomEventModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await CustomEventModel.find(query).countDocuments();

  if (!customEventList) {
    return next(
      new ErrorHandler("No Custom Event List are Found or Fetched", 400)
    );
  }

  res.status(200).json({
    success: true,
    message: "All Custom Event List is Fetched Successfully",
    customEventList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalCustomEvents: totalCount,
  });
});

// Controller To Get Single Custom Event List
const getSingleCustomEventList = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const eventId = req.params.eventId;

  let existingCustomEvent = await CustomEventModel.findById(eventId).lean();

  if (!existingCustomEvent) {
    return new ErrorHandler("Custom Event List Doesn't Existing or Found", 404);
  }

  res.status(200).json({
    success: true,
    message: "Custom Event List is Fetched Successfully",
    customEventData: existingCustomEvent,
  });
});

//Controller To Update Custom Event List
const updateCustomEventList = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  let {
    title,
    slug,
    name,
    eventType,
    sequence,
    metaTitle,
    metaDescription,
    metaKeywords,
    active,
  } = req.body;

  const existingCustomEvent = await CustomEventModel.findById(eventId);
  if (!existingCustomEvent) {
    return next(new ErrorHandler("Existing Pooja List is Not Found", 400));
  }

  if (name) existingCustomEvent.name = name;
  if (title)
    existingCustomEvent.title =
      typeof title === "string" ? JSON.parse(title) : title;
  if (active !== null && active !== undefined)
    existingCustomEvent.active = active;
  if (slug) existingCustomEvent.slug = slug;
  if (metaTitle) existingCustomEvent.metaTitle = metaTitle;
  if (metaDescription) existingCustomEvent.metaDescription = metaDescription;
  if (metaKeywords) existingCustomEvent.metaKeywords = metaKeywords;
  if (sequence) existingCustomEvent.sequence = sequence;

  await existingCustomEvent.save();

  res.status(200).json({
    success: true,
    message: "Custom Event is Updated Successfully",
    existingCustomEvent,
  });
});

//For User End
const getCustomEventListForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const selectedLanguage = req.query.selectedLanguage || "en";

  const query = { active: true };

  const CustomEventList = await CustomEventModel.find(query).sort({
    sequence: 1,
  });

  if (!CustomEventList) {
    return next(new ErrorHandler("NO Custom Events is Found or Fetched", 404));
  }

  const formattedData = CustomEventList.map((event) => {
    return {
      ...event._doc,
      title: event.title[selectedLanguage],
    };
  });

  res.status(200).json({
    success: true,
    message: "All Custom Event List is Fetched Successfully",
    data: formattedData,
  });
});

module.exports = {
  createCustomEvent,
  getCustomEventList,
  getSingleCustomEventList,
  updateCustomEventList,
  getCustomEventListForUser,
};
