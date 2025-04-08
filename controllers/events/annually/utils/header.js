const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../../../utils/errorHandler");
const {
  headerEventModel,
} = require("../../../../models/events/annually/utils/header");



const createHeaderEvent = catchAsyncErrors(async (req, res, next) => {
  

  let {
    title,
    sectionId,
    sequence,
    parent,
    parentId,
    eventId,
    button,
    buttonText,
    Link,
    buttonBgColor,
    buttonTextColor,
    active,
  } = req.body;



  // if (parent !== undefined) {
  //   if (parent) {
  //     parent = parent?.split(",").filter(Boolean);
  //   } else {
  //     parent = [];
  //   }
  // }



  const newHeaderEvent = await headerEventModel.create({
    title: title && JSON.parse(title),
    sequence,
    parent: parent,
    sectionId,
    parentId,
    eventId,
    button,
    buttonText: buttonText && JSON.parse(buttonText),
    Link,
    buttonBgColor,
    buttonTextColor,
    active,
  });

  res.status(200).json({
    success: true,
    HeaderEvent: newHeaderEvent,
    message: "Header created successfully",
  });
});

const getAllHeaderList = catchAsyncErrors(async (req, res, next) => {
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

  let HeaderList = await headerEventModel
    .find(query)
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 });

  const totalCount = await headerEventModel.find(query).countDocuments();

  if (!HeaderList) {
    return next(new ErrorHandler("No Header List are Found or Fetched", 400));
  }

  res.status(200).json({
    success: true,
    message: "All Header List is Fetched Successfully",
    HeaderList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalHeaders: totalCount,
  });
});

const getSingleHeaderList = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const eventId = req.params.eventId;

  let existingHeader = await headerEventModel.findById(eventId).lean();

  if (!existingHeader) {
    return new ErrorHandler("Header List Doesn't Existing or Found", 404);
  }

  res.status(200).json({
    success: true,
    message: "Header List is Fetched Successfully",
    HeaderData: existingHeader,
  });
});

const UpdateHeader = catchAsyncErrors(async (req, res, next) => {
  const headerId = req.params.eventId;
  let {
    title,
    sequence,
    parent,
    sectionId,
    parentId,
    eventId,
    button,
    buttonText,
    Link,
    buttonBgColor,
    buttonTextColor,
    active,
  } = req.body;

  const existingHeader = await headerEventModel.findById(headerId);
  if (!existingHeader) {
    return next(new ErrorHandler("Existing Header is Not Found", 400));
  }

  if (title)
    existingHeader.title =
      typeof title === "string" ? JSON.parse(title) : title;
  if (active !== null && active !== undefined)
    existingHeader.active = active;
  if (parent) existingHeader.parent = parent;
  if (sectionId) existingHeader.sectionId = sectionId;
  if (parentId) existingHeader.parentId = parentId;
  if (eventId) existingHeader.eventId = eventId;
  if (button) existingHeader.button = button;
  if (Link) existingHeader.Link = Link;
  if (sequence) existingHeader.sequence = sequence;
  if (buttonText)
    existingHeader.buttonText =
      typeof buttonText === "string"
        ? JSON.parse(buttonText)
        : buttonText;
  if (buttonBgColor) existingHeader.buttonBgColor = buttonBgColor;
  if (buttonTextColor) existingHeader.buttonTextColor = buttonTextColor;

  await existingHeader.save();

  res.status(200).json({
    success: true,
    message: "Header is Updated Successfully",
    existingHeader,
  });
});

//For User End
const getHeaderForUser = catchAsyncErrors(
  async (req, res, next) => {
    
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en";
    
    const query = { active: true };

    const headerList = await headerEventModel.find(query).sort({sequence: 1})

    
    

    if (!headerList) {
      return next(
        new ErrorHandler("NO Monthly Events is Found or Fetched", 404)
      );
    }

    const formattedData = headerList.map((event) => {
      return {
        ...event._doc,
        title: event?.title?.[language],
        buttonText: event.buttonText?.[language],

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
  createHeaderEvent,
  getAllHeaderList,
  getSingleHeaderList,
  UpdateHeader,
  getHeaderForUser
};
