const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../../../utils/errorHandler");

const {
  OverviewModel,
} = require("../../../../models/events/annually/utils/overview");

const createOverviewEvent = catchAsyncErrors(async (req, res, next) => {
  let {
    section,
    backgroundColor,
    background_image,
    backgroundStatus,
    imageStatus,
    image,
    imageAlignment,
    DesignType,
    sideImage,
    Heading,
    title,
    description,
    button,
    buttonText,
    Link,
    buttonBgColor,
    buttonTextColor,
    buttonAllignment,
    active,
  } = req.body;

  const parsedTitle = typeof title === "string" ? JSON.parse(title) : title;
  const parsedDescription =
    typeof description === "string" ? JSON.parse(description) : description;
  const parsedbuttonText =
    typeof buttonText === "string" ? JSON.parse(buttonText) : buttonText;
  const parsedDesignType = Array.isArray(DesignType)
    ? DesignType.map((item) => Number(item))
    : [Number(DesignType)];

  const newOverviewEvent = await OverviewModel.create({
    section,
    backgroundColor,
    background_image,
    backgroundStatus,
    imageStatus,
    image,
    imageAlignment,
    DesignType: parsedDesignType,
    sideImage,
    Heading,
    title: parsedTitle,
    description: parsedDescription,
    button,
    buttonText: parsedbuttonText,
    Link,
    buttonBgColor,
    buttonTextColor,
    buttonAllignment,
    active,
  });

  res.status(200).json({
    success: true,
    OverviewEvent: newOverviewEvent,
    message: "Overview created successfully",
  });
});

const getAllOverviewList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const eventId = req.params.eventId

  const skip = (page - 1) * limit;

  let query = {
    eventId: eventId
  };

  
  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let OverviewList;
  if (req.query.exportData === "true") {
    OverviewList = await OverviewModel.find(query).sort({ createdAt: -1 });
  } else {
    OverviewList = await OverviewModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await OverviewModel.find(query).countDocuments();

  if (!OverviewList) {
    return next(new ErrorHandler("No Overview List are Found or Fetched", 400));
  }

  res.status(200).json({
    success: true,
    message: "All Overview List is Fetched Successfully",
    OverviewList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalOverviews: totalCount,
  });
});

const getSingleOverviewList = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const eventId = req.params.eventId;

  let existingOverview = await OverviewModel.findById(eventId).lean();

  if (!existingOverview) {
    return new ErrorHandler("Overview List Doesn't Existing or Found", 404);
  }

  res.status(200).json({
    success: true,
    message: "Overview List is Fetched Successfully",
    OverviewData: existingOverview,
  });
});

const UpdateOverview = catchAsyncErrors(async (req, res, next) => {
  const OverviewId = req.params.eventId;
  let {
    section,
    backgroundColor,
    background_image,
    backgroundStatus,
    imageStatus,
    image,
    imageAlignment,
    DesignType,
    sideImage,
    Heading,
    title,
    description,
    button,
    buttonText,
    Link,
    buttonBgColor,
    buttonTextColor,
    buttonAllignment,
    active,
  } = req.body;

  const existingOverview = await OverviewModel.findById(OverviewId);
  if (!existingOverview) {
    return next(new ErrorHandler("Existing Overview is Not Found", 400));
  }

  if (section) existingOverview.section = section;
  if (backgroundColor) existingOverview.backgroundColor = backgroundColor;
  if (background_image) existingOverview.background_image = background_image;
  if (backgroundStatus !== undefined)
    existingOverview.backgroundStatus = backgroundStatus;
  if (imageStatus !== undefined) existingOverview.imageStatus = imageStatus;
  if (image) existingOverview.image = image;
  if (imageAlignment) existingOverview.imageAlignment = imageAlignment;
  if (DesignType)
    existingOverview.DesignType = Array.isArray(DesignType)
      ? DesignType.map((item) => Number(item))
      : [Number(DesignType)];
  if (sideImage) existingOverview.sideImage = sideImage;
  if (Heading) existingOverview.Heading = Heading;
  if (title)
    existingOverview.title =
      typeof title === "string" ? JSON.parse(title) : title;
  if (description)
    existingOverview.description =
      typeof description === "string"
        ? JSON.parse(description)
        : description;
  if (button) existingOverview.button = button;
  if (buttonText)
    existingOverview.buttonText =
      typeof buttonText === "string" ? JSON.parse(buttonText) : buttonText;
  if (Link) existingOverview.Link = Link;
  if (buttonBgColor) existingOverview.buttonBgColor = buttonBgColor;
  if (buttonTextColor) existingOverview.buttonTextColor = buttonTextColor;
  if (buttonAllignment) existingOverview.buttonAllignment = buttonAllignment;
  if (active !== null && active !== undefined) existingOverview.active = active;

  await existingOverview.save();

  res.status(200).json({
    success: true,
    message: "Overview is Updated Successfully",
    existingOverview,
  });
});

module.exports = {
  createOverviewEvent,
  getAllOverviewList,
  getSingleOverviewList,
  UpdateOverview,
};
