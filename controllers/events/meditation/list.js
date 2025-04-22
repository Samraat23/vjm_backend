const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const { MeditationEvent } = require("@models/events/meditation/list");
const ErrorHandler = require("@utils/errorHandler");

//Controller to Create the Meditation Event List
const createMeditationEvent = catchAsyncErrors(async (req, res, next) => {
  let {
    name,
    slug,
    sequence,
    metaTitle,
    metaDescription,
    metaKeywords,
    content,
  } = req.body;

  const existingMeditationEvent = await MeditationEvent.findOne({
    name: name,
    slug: slug,
  });

  if (existingMeditationEvent) {
    return next(
      new ErrorHandler(
        "Meditation Event is Already Exists with Provided Name or Slug"
      )
    );
  }

  const parsedContent =
    typeof content === "string" ? JSON.parse(content) : content;

  const meditationEvent = await MeditationEvent.create({
    name: name,
    slug: slug,
    sequence: sequence,
    metaTitle: metaTitle,
    metaDescription: metaDescription,
    metaKeywords: metaKeywords,
    content: parsedContent,
  });

  res.status(200).json({
    success: true,
    meditationEvent,
    message: "Meditation Event List is Created Successfully",
  });
});

// Controller To Get meditation Event List
const getMeditationEventList = catchAsyncErrors(async (req, res, next) => {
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

  let meditationEventList;
  if (req.query.exportData === "true") {
    meditationEventList = await MeditationEvent.find(query).sort({
      createdAt: -1,
    });
  } else {
    meditationEventList = await MeditationEvent.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await MeditationEvent.find(query).countDocuments();

  if (!meditationEventList) {
    return next(
      new ErrorHandler("No Meditation Event List are Found or Fetched", 400)
    );
  }

  res.status(200).json({
    success: true,
    message: "All Meditation Event List is Fetched Successfully",
    meditationEventList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalMeditationEvents: totalCount,
  });
});

// Controller To Get Single meditation Pooja Event List
const getSingleMeditationEventList = catchAsyncErrors(
  async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const eventId = req.params.eventId;

    let existingMeditationEvent = await MeditationEvent.findById(
      eventId
    ).lean();

    if (!existingMeditationEvent) {
      return new ErrorHandler(
        "Meditation Event List Doesn't Existing or Found",
        404
      );
    }

    res.status(200).json({
      success: true,
      message: "Meditation Event List is Fetched Successfully",
      meditationEventData: existingMeditationEvent,
    });
  }
);

//Controller To Update Yugrishi Pooja List
const updateMeditationEvent = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  let {
    name,
    slug,
    sequence,
    metaTitle,
    metaDescription,
    metaKeywords,
    content,
    active,
  } = req.body;

  // Fetch the existing Pooja List
  const existingMeditationEvent = await MeditationEvent.findById(eventId);
  if (!existingMeditationEvent) {
    return next(new ErrorHandler("Existing Pooja List is Not Found", 400));
  }

  // Update Pooja List Details
  if (name) existingMeditationEvent.name = name;
  if (slug) existingMeditationEvent.slug = slug;
  if (sequence) existingMeditationEvent.sequence = sequence;
  if (content) existingMeditationEvent.content = JSON.parse(content);
  if (metaTitle) existingMeditationEvent.metaTitle = metaTitle;
  if (metaDescription)
    existingMeditationEvent.metaDescription = metaDescription;
  if (metaKeywords) existingMeditationEvent.metaKeywords = metaKeywords;
  if (active !== null && active !== undefined)
    existingMeditationEvent.active = active;

  await existingMeditationEvent.save();

  res.status(200).json({
    success: true,
    message: "Yugrishi Pooja List is Updated Successfully",
    existingMeditationEvent,
  });
});

//For User End
const getMeditationEventListForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";

    const query = { active: true };

    const meditationEventList = await MeditationEvent.find(query).sort({
      sequence: 1,
    });

    if (!meditationEventList) {
      return next(
        new ErrorHandler("NO Meditation Events is Found or Fetched", 404)
      );
    }

    const formattedData = meditationEventList.map((event) => {
      return {
        ...event._doc,
        title: event.title[language],
        eventLocation: event.eventLocation[language],
      };
    });

    res.status(200).json({
      success: true,
      message: "All Meditation Event List is Fetched Successfully",
      data: formattedData,
    });
  }
);

module.exports = {
  createMeditationEvent,
  updateMeditationEvent,
  getSingleMeditationEventList,
  getMeditationEventList,
  getMeditationEventListForUser,
};
