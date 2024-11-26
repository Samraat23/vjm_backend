const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const Employee = require("../models/employeeModel");
const Module = require("../models/moduleModel");
const ErrorHandler = require("../utils/errorHandler");

// For Create the Module
exports.createModule = catchAsyncErrors(async (req, res, next) => {
  const { name } = req.body;

  const existingModule = await Module.findOne({ name: name });
  if (existingModule) {
    return next(
      new ErrorHandler("Module with Provided Name is Already Exists"),
      409
    );
  }

  const module = await Module.create({
    name: name,
  });

  console.log("The Module value is:", module);

  res.status(201).json({
    success: true,
    message: "Module is Created Successfully",
    module,
  });
});

// For Delete the Module and Update the All Employee Models
exports.deleteModule = catchAsyncErrors(async (req, res, next) => {
  const moduleId = req.params.moduleId;

  const existingModule = await Module.findById(moduleId);
  if (!existingModule) {
    return next(new ErrorHandler("Module Doesn't Find By ID", 404));
  }

  const deleteModule = await Module.findByIdAndDelete(moduleId);
  if (!deleteModule) {
    return next(new ErrorHandler("Module Doesn't Find To Delete", 404));
  }

  // Remove the Module from Each Employee Schema's
  await Employee.updateMany(
    { "permissions.moduleId": moduleId },
    { $pull: { permissions: { moduleId } } }
  );

  res.status(200).json({
    success: true,
    message: "Module and their related permission is Deleted Successfully ",
  });
});

// Get All Module
exports.getAllModule = catchAsyncErrors(async (req, res, next) => {
  const allModuleList = await Module.find({});

  if (!allModuleList) {
    return new ErrorHandler("No Module Found", 404);
  }
  const totalCount = await Module.countDocuments();

  res.status(200).json({
    success: true,
    message: "All Module List is Fetched Successfully",
    allModuleList,
    totalCount,
  });
});

// Update Existing Module
exports.updateModule = catchAsyncErrors(async (req, res, next) => {
  const moduleId = req.params.moduleId;
  const { name, active } = req.body;

  const existingModule = await Module.findById(moduleId);
  console.log("existingModule value is:", existingModule);

  if (!existingModule) {
    return new ErrorHandler(`No Module Exists with Provided ${moduleId}`, 409);
  }

  if (name) existingModule.name = name;
  if (active !== null && active !== undefined) existingModule.active = active; 

  await existingModule.save();
  res.status(200).json({
    success: true,
    message: "Module is Updated Successfully",
    existingModule,
  });
});

// Get Single Module
exports.getSingleModule = catchAsyncErrors(async (req, res, next) => {
  const moduleId = req.params.moduleid;

  const existingModule = await Module.findById(moduleId);

  if (!existingModule) {
    return new ErrorHandler("Module Doesn't Exists or Found", 404);
  }

  res.status(200).json({
    success: true,
    message: "Module is Fetched Successfully",
    module: existingModule,
  });
});
