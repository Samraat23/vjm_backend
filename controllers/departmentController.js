const ErrorHandler = require("../utils/errorHandler");
const catchAsyncErros = require("../middlewares/catchAsyncErrors");
const Department = require("../models/departmentModel");

// Create Department
exports.createDepartment = catchAsyncErros(async (req, res, next) => {
  const { name } = req.body;

  const existingDepartment = await Department.findOne({ name: name });
  if (existingDepartment) {
    return next(
      new ErrorHandler("Department with provided name is Already Exists!!", 409)
    );
  }
  const department = await Department.create({
    name,
    createdBy: req.employee._id,
  });

  res.status(201).json({
    success: true,
    message: "Department is Created Successfully",
    department,
  });
});

// Get All Department
exports.getAllDepartment = catchAsyncErros(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = limit * (page - 1);

  //   console.log("The URL value is:", url, page, limit, skip);
  const totalDepartmentCounts = await Department.find().countDocuments();
  const allDepartmentList = await Department.find();
  if (!allDepartmentList) {
    return next(new ErrorHandler("No Departments are Found to Fetched", 400));
  }

  res.status(200).json({
    success: true,
    message: "All Department List is Fetched Successfully",
    allDepartmentList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalDepartmentCounts / limit),
    totalDepartment: totalDepartmentCounts,
  });
});

// Update Department
exports.updateDepartment = catchAsyncErros(async (req, res, next) => {
  const departmentId = req.params.departmentId;
  const { name, status } = req.body;

  const existingDepartment = await Department.findById({ _id: departmentId });

  if (!existingDepartment) {
    return next(new ErrorHandler("Department Not Found", 400));
  }

  if (name) existingDepartment.name = name;
  if (status !== null && status !== undefined)
    existingDepartment.status = status;
  if (req.employee._id) existingDepartment.updatedBy = req.employee._id;

  await existingDepartment.save();

  res.status(200).json({
    success: true,
    message: "Department is Updated Successfully",
    existingDepartment,
  });
});

// Delete Department
exports.deleteDepartment = catchAsyncErros(async (req, res, next) => {
  const departmentId = req.params.departmentId;

  const existingDepartment = await Department.findById(departmentId);
  if (!existingDepartment) {
    return next(new ErrorHandler("Department Doesn't Found"));
  }

  await Department.findByIdAndDelete(departmentId);

  res.status(200).json({
    success: true,
    message: "Department is Deleted Succssfully",
  });
});
