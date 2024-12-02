const ErrorHandler = require("../utils/errorHandler");
const catchAsyncErros = require("../middlewares/catchAsyncErrors");
const Department = require("../models/departmentModel");
const Module = require("../models/moduleModel");
const DepartmentPermission = require("../models/departmentPermissionModel");
const catchAsyncErrors = require("../middlewares/catchAsyncErrors");

// Create Department
exports.createDepartment = catchAsyncErros(async (req, res, next) => {
  const { name, modulePermissionsList, contentPermissions } = req.body;

  console.log("The Department request body is:", req.body);

  const existingDepartment = await Department.findOne({ name: name });
  if (existingDepartment) {
    return next(
      new ErrorHandler("Department with provided name is Already Exists!!", 409)
    );
  }
  const department = await Department.create({
    name,
    contentPermissions: {
      app: contentPermissions?.app,
      web: contentPermissions?.web,
      seo: contentPermissions?.seo,
    },
    // createdBy: req.employee._id,
  });

  console.log("The department value is", department);

  // Validate Module Permission and Create Department Permission
  if (
    Array.isArray(modulePermissionsList) &&
    modulePermissionsList?.length > 0
  ) {
    const modulePermissionData = modulePermissionsList.map((module) => ({
      departmentId: department?._id,
      moduleId: module.id,
      permission: {
        view: module.view || false,
        add: module.add || false,
        edit: module.edit || false,
        delete: module.delete || false,
        download: module.download || false,
      },
    }));

    // Insert All the Permissions in Bulk
    await DepartmentPermission.insertMany(modulePermissionData);
  }

  res.status(201).json({
    success: true,
    message: "Department is and its Permissions Created Successfully",
    department,
  });
});

// Get All Department
exports.getAllDepartment = catchAsyncErros(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = limit * (page - 1);

  console.log("The URL value is:", url, page, limit, skip);
  const totalDepartmentCounts = await Department.find().countDocuments();
  const allDepartmentList = await Department.find()
    .populate({
      path: "createdBy",
      select: "name active",
    })
    .limit(limit)
    .skip(skip);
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
  const { name, active, modulePermissionsList, contentPermissions } = req.body;

  console.log("Test1", req.body);
  // Fetch the existing department
  const existingDepartment = await Department.findById(departmentId);
  if (!existingDepartment) {
    return next(new ErrorHandler("Department Not Found", 400));
  }

  console.log("Test2", existingDepartment.name);
  // Update department details
  if (name) existingDepartment.name = name;
  if (active !== null && active !== undefined)
    existingDepartment.active = active;
  if (contentPermissions.app)
    existingDepartment.contentPermissions.app = contentPermissions.app;
  if (contentPermissions.web)
    existingDepartment.contentPermissions.web = contentPermissions.web;
  if (contentPermissions.seo)
    existingDepartment.contentPermissions.seo = contentPermissions.seo;

  // Iterate through the modulePermissionsList

  console.log("Test3");
  if (modulePermissionsList && modulePermissionsList?.length > 0) {
    for (const modulePermission of modulePermissionsList) {
      const {
        id: moduleId,
        view,
        add,
        edit,
        delete: del,
        download,
      } = modulePermission;

      // Check if the permission already exists for the module and department
      let existingPermission = await DepartmentPermission.findOne({
        departmentId,
        moduleId,
      });

      console.log("Test4");

      if (existingPermission) {
        // Update existing permission
        existingPermission.permission.view = view;
        existingPermission.permission.add = add;
        existingPermission.permission.edit = edit;
        existingPermission.permission.delete = del;
        existingPermission.permission.download = download;
        await existingPermission.save();
      } else {
        // Create new permission
        await DepartmentPermission.create({
          departmentId,
          moduleId,
          permission: {
            view,
            add,
            edit,
            delete: del,
            download,
          },
        });
      }
      console.log("Test6");
    }
  }

  // Save the updated department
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

// Get Single Department
exports.getSingleDepartment = catchAsyncErrors(async (req, res, next) => {
  const departmentId = req.params.departmentId;

  const existingDepartment = await Department.findById(departmentId).lean();

  if (!existingDepartment) {
    return new ErrorHandler("Department Doesn't Existing or Found", 404);
  }

  // Fetched its Department Permission
  const modulesList = await Module.find().lean();

  const modulePermissionsList = [];
  for (const moduleItem of modulesList) {
    const modulePermissions = await DepartmentPermission.findOne({
      departmentId: existingDepartment._id,
      moduleId: moduleItem._id,
    });

    let permission = {
      id: moduleItem._id,
      name: moduleItem.name,
      view: false,
      add: false,
      edit: false,
      delete: false,
      download: false,
    };
    if (modulePermissions) {
      permission = {
        id: moduleItem._id,
        name: moduleItem.name,
        ...modulePermissions.permission,
      };
    }

    modulePermissionsList.push(permission);
  }

  //console.log("The modulePermission value is:", modulePermissions);

  const departmentData = {
    name: existingDepartment?.name,
    contentPermissions: existingDepartment?.contentPermissions,
    modulePermissionsList,
  };
  res.status(200).json({
    success: true,
    message: "Department is Fetched Successfully",
    departmentData,
  });
});
