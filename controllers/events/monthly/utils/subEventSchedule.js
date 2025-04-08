const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const SubEventScheduleModel = require("../../../../models/events/monthly/utils/subEventSchedule");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");

//Controller to Create the Monthly Sub Event List
const createSubEventSchedule = catchAsyncErrors(async (req, res, next) => {
  let { name, sequence, content, eventId, subEventId } = req.body;
  console.log("req.body", req.body)

  const { logoImage } = req.files;

  let logoImageURL;
  if (logoImage) {
    logoImageURL = logoImage[0]?.key;
  }

  const existingSubEventSchedule = await SubEventScheduleModel.findOne({
    name: name,
  });
  if (existingSubEventSchedule) {
    return next(
      new ErrorHandler(
        "Montly Sub Event Schedule is Already Exists with Provided Name"
      )
    );
  }

  const monthlySubEvent = await SubEventScheduleModel.create({
    name: name,
    sequence: sequence,
    logoImage: logoImageURL,
    eventId: eventId,
    subEventId: subEventId,
    content: content && JSON.parse(content),
  });

  res.status(200).json({
    success: true,
    monthlySubEvent,
    message: "Monthly Sub Event Schedule List is Created Successfully",
  });
});

// Controller To Get Monthy Sub Event Schedule List
const getSubEventScheduleList = catchAsyncErrors(async (req, res, next) => {
  console.log("req.params.subEventId",req.params.subEventId)
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = (page - 1) * limit;
  const subEventId = req.params.subEventId;


  const query = {
    subEventId: subEventId,
  };

  let monthlySubEventScheduleList = await SubEventScheduleModel.find(query)
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 });

  const totalCount = await SubEventScheduleModel.find(query).countDocuments();

  if (!monthlySubEventScheduleList) {
    return next(
      new ErrorHandler(
        "No Monthly Sub Event Schedule List are Found or Fetched",
        400
      )
    );
  }

  for (let ScheduleData of monthlySubEventScheduleList) {
    if (ScheduleData?.logoImage) {
      ScheduleData.logoImage = await getFullS3Url(ScheduleData.logoImage);
    }
  }


  console.log("monthlySubEventScheduleList", monthlySubEventScheduleList)

  res.status(200).json({
    success: true,
    message: "All Monthly Sub Event Schedule List is Fetched Successfully",
    monthlySubEventScheduleList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalMonthlyEventSchedule: totalCount,
  });
});

// Controller To Get Single Montly Pooja Event List
const getSingleSubEventScheduleList = catchAsyncErrors(
  async (req, res, next) => {
    const scheduleId = req.params.scheduleId;

    let existingSubEventSchedule = await SubEventScheduleModel.findById(
      scheduleId
    ).lean();

    if (!existingSubEventSchedule) {
      return new ErrorHandler(
        "Monthly Sub Event Schedule List Doesn't Existing or Found",
        404
      );
    }


    if (existingSubEventSchedule?.logoImage) {
      existingSubEventSchedule.logoImage = await getFullS3Url(
        existingSubEventSchedule.logoImage
      );
    }

    res.status(200).json({
      success: true,
      message: "Monthly Sub Event Schedule List is Fetched Successfully",
      subEventScheduletData: existingSubEventSchedule,
    });
  }
);

//Controller To Update Monthly Sub Events
const updateSubEventSchedule = catchAsyncErrors(async (req, res, next) => {
  const scheduleId = req.params.scheduleId;
  let { name, sequence, content, active, eventId, subEventId } = req.body;

  // Fetch the existing Pooja List
  const existingSubEventSchedule = await SubEventScheduleModel.findById(
    scheduleId
  );

  if (!existingSubEventSchedule) {
    return next(
      new ErrorHandler("Existing Monthly Sub Event Schedule is Not Found", 400)
    );
  }

  // Handle file upload if exists
  let scheduleImageURL = existingSubEventSchedule.logoImage;
  if (req.files && req.files.length > 0) {
    scheduleImageURL = req.files[0]?.key;
  }

  // Update Pooja List Details
  if (name) existingSubEventSchedule.name = name;
  if (content) existingSubEventSchedule.title = JSON.parse(content);
  if (sequence) existingSubEventSchedule.sequence = sequence;
  if (active) existingSubEventSchedule.active = active;
  if (eventId) existingSubEventSchedule.eventId = eventId;
  if (subEventId) existingSubEventSchedule.subEventId = subEventId;
  if (scheduleImageURL) existingSubEventSchedule.logoImage = scheduleImageURL;

  await existingSubEventSchedule.save();

  res.status(200).json({
    success: true,
    message: "Monthly Pooja Sub Event Schedule is Updated Successfully",
    existingSubEventSchedule,
  });
});

module.exports = {
  createSubEventSchedule,
  getSubEventScheduleList,
  getSingleSubEventScheduleList,
  updateSubEventSchedule,
};
