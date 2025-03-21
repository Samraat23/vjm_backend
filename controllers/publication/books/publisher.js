const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const Publishers = require("../../../models/publication/books/publisher");
const ErrorHandler = require("../../../utils/errorHandler");

const createPublisher = catchAsyncErrors(async (req, res, next) => {
  const { name, slug, title } = req.body;

  const existingPublisher = await Publishers.findOne({
    name: name,
    slug: slug,
  });

  if (existingPublisher) {
    return next(
      new ErrorHandler(
        "Publisher is Already Exists or Found Provided Details",
        400
      )
    );
  }
  const publisher = await Publishers.create({
    name,
    slug,
    title: title && JSON.parse(title),
  });
  res.status(201).json({
    success: true,
    message: "Publisher is Created Successfuly",
    publisher,
  });
});

const getPublishers = catchAsyncErrors(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  let query = {};
  if (req.query.text) {
    query.name = { $regex: req.query.text, $options: "i" };
  }
  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let PublishersData;

  if (req.query.exportData === "true") {
    PublishersData = await Publishers.find(query);
  } else {
    PublishersData = await Publishers.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ _id: -1 });
  }

  if (!PublishersData) {
    return next(new ErrorHandler("No Publishers are Found to Fetched", 400));
  }

  const totalCount = await Publishers.find(query).countDocuments();

  res.status(201).json({
    totalCount,
    PublishersData,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    success: true,
    message: "Publishers are Fetched Successfuly",
  });
});

const getSinglePublisher = catchAsyncErrors(async (req, res, next) => {
  const publisherId = req.params.id;
  const publisherdata = await Publishers.findById(publisherId);

  if (!publisherdata) {
    return next(new ErrorHandler("No publisher found ", 404));
  }

  res.status(201).json({
    success: true,
    message: "Publisher get successfuly",
    publisherdata,
  });
});

const updatePublisher = catchAsyncErrors(async (req, res, next) => {
  const { name, slug, active, title } = req.body;
  let existingPublisher = await Publishers.findById(req.params.id);

  if (!existingPublisher) {
    return next(new ErrorHandler("Publisher not found", 404));
  }
  if (name) existingPublisher.name = name;
  if (slug) existingPublisher.slug = slug;
  if (active !== null && active !== undefined)
    existingPublisher.active = active;
  if (title) existingPublisher.title = JSON.parse(title);

  await existingPublisher.save();
  res.status(201).json({
    success: true,
    message: "Publisher is updated successfuly",
    existingPublisher,
  });
});

const deletePublisher = catchAsyncErrors(async (req, res, next) => {
  let publisher = await Publishers.findById(req.params.id);
  if (!publisher) {
    return next(new ErrorHandler("Publisher not found", 404));
  }
  await Publishers.deleteOne();
  res.status(201).json({
    message: "Publisher deleted successfuly",
    success: true,
  });
});

module.exports = {
  createPublisher,
  getPublishers,
  getSinglePublisher,
  updatePublisher,
  deletePublisher,
};
