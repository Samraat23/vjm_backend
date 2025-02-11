
const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const Tags = require("../../models/tags/tagsModel");
const ErrorHandler = require("../../utils/errorHandler");

exports.createTag = catchAsyncErrors(async (req, res, next) => {
  const { name, slug, title } = req.body;
  const existingTag = await Tags.findOne({ name: name, slug: slug });
  if (existingTag) {
    return next(
      new ErrorHandler("Tag is Already Exists or Found Provided Details", 400)
    );
  }
  const tag = await Tags.create({
    name,
    slug,
    title: title && JSON.parse(title),
  });
  res.status(201).json({
    success: true,
    message: "Tag is Created Successfuly",
    tag,
  });
});

exports.getTags = catchAsyncErrors(async (req, res, next) => {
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

  let TagsData;

  if (req.query.exportData === "true") {
    TagsData = await Tags.find(query);
  } else {
    TagsData = await Tags.find(query).skip(skip).limit(limit).sort({ _id: -1 });
  }

  if (!TagsData) {
    return next(new ErrorHandler("No Tags are Found to Fetched", 400));
  }

  const totalCount = await Tags.find(query).countDocuments();

  res.status(201).json({
    totalCount,
    TagsData,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    success: true,
    message: "Tags are Fetched Successfuly",
  });
});

exports.getSingleTag = catchAsyncErrors(async (req, res, next) => {
  const tagId = req.params.id;
  const tagdata = await Tags.findById(tagId);

  if (!tagdata) {
    return next(new ErrorHandler("No tag found ", 404));
  }

  res.status(201).json({
    success: true,
    message: "Tag get successfuly",
    tagdata,
  });
});

exports.updateTag = catchAsyncErrors(async (req, res, next) => {
  const { name, slug, active, title } = req.body;
  let existingTag = await Tags.findById(req.params.id);

  if (!existingTag) {
    return next(new ErrorHandler("Tag not found", 404));
  }
  if (name) existingTag.name = name;
  if (slug) existingTag.slug = slug;
  if (active !== null && active !== undefined) existingTag.active = active;
  if (title) existingTag.title = JSON.parse(title)

  await existingTag.save();
  res.status(201).json({
    success: true,
    message: "Tag is updated successfuly",
    existingTag,
  });
});

exports.deleteTag = catchAsyncErrors(async (req, res, next) => {
  let tag = await Tags.findById(req.params.id);
  if (!tag) {
    return next(new ErrorHandler("Tag not found", 404));
  }
  await Tags.deleteOne();
  res.status(201).json({
    message: "Tag deleted successfuly",
    success: true,
  });
});

// Get All Active Tags Based on the Selected Language
exports.getAllTagsForUser = catchAsyncErrors(async (req, res, next) => {
  let query = { active: true }
  const selectedLanguage = req.query.selectedLanguage ?? "en";
  const tagsList = await Tags.find(query);

  let formattedData = [];
  formattedData = tagsList.map((tag) => ({
    ...tag._doc,
    title: tag?.title?.[selectedLanguage] || ''
  }));
  res.status(200).json({
    success: true,
    message: "Tags are Fetched Successfully",
    tagsData: formattedData
  })
})