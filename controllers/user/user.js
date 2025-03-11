
const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const UserModel = require("../../models/user/user");
const crypto = require("crypto");
const ErrorHandler = require("../../middlewares/error");

// Register a User
const registerUser = catchAsyncErrors(async (req, res, next) => {
    const { name, phone, email, password, confirmPassword } = req.body;
    let existingUser = await UserModel.findOne({ phone });

    if (existingUser && existingUser.isVerfied) {
        return next(new ErrorHandler("A verified user already exists with this mobile number", 400));
    }
    const isIndianUser = phone.startsWith("+91");
    const otp = "1234";
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    if (isIndianUser) {
        if (existingUser) {
            existingUser.otp = otp;
            existingUser.otpExpires = otpExpires;
            await existingUser.save();
        } else {
            existingUser = await UserModel.create({
                name,
                phone,
                email,
                otp,
                otpExpires,
                isVerfied: false,
            });
        }
    } else {
        if (!password || password !== confirmPassword) {
            return next(new ErrorHandler("Password and Confirm Password must match", 400));
        }

        if (existingUser) {
            return next(new ErrorHandler("A user already exists with this mobile number", 400));
        }

        existingUser = await UserModel.create({
            name,
            phone,
            email,
            password,
            otp,
            otpExpires,
            isVerfied: false,
        });
    }

    res.status(201).json({
        success: true,
        message: "OTP sent successfully",
        user: existingUser,
    });
});


const verifyRegistrationOTP = catchAsyncErrors(async (req, res, next) => {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
        return res.status(400).json({
            success: false,
            message: "Phone and OTP are required",
        });
    }
    
    const existingUser = await UserModel.findOne({ phone });

    if (!existingUser) {
        return res.status(404).json({
            success: false,
            message: "User not found",
        });
    }

    // Check if OTP matches and is not expired
    if (existingUser.otp !== otp) {
        return res.status(400).json({
            success: false,
            message: "Incorrect OTP",
        });
    }

    if (existingUser.otpExpires < Date.now()) {
        return res.status(400).json({
            success: false,
            message: "OTP has expired",
        });
    }

    // Update user as verified and clear OTP fields
    await UserModel.updateOne(
        { phone },
        {
            $set: { isVerfied: true },
            $unset: { otp: "", otpExpires: "" }, // Removes OTP fields after verification
        }
    );

    res.status(200).json({
        success: true,
        message: "OTP verified successfully",
    });
})


// Login User

// const loginEmployee = catchAsyncErrors(async (req, res, next) => {
//     const { email, password } = req.body;

//     if (!email || !password) {
//         return next(new ErrorHandler("Please Enter Your Email & Password", 400));
//     }

//     const employee = await UserModel.findOne({ email }).select("+password");

//     if (!employee) {
//         return next(new ErrorHandler("Invalid Email or Password!!", 401));
//     }

//     const isPasswordMatched = await employee.comparePassword(password);
//     if (!isPasswordMatched) {
//         return next(new ErrorHandler("Invalid Email or Password!!", 401));
//     }

//     //   const token = employee.getJWTToken();

//     //   res.status(201).json({
//     //     success: true,
//     //     message: "User is Login Successfully",
//     //     token,
//     //   });
//     sendToken(employee, 200, res);
// });

// // Get All User
// exports.getAllEmployee = catchAsyncErrors(async (req, res, next) => {
//     const url = req.protocol + "://" + req.get("host");
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 5;
//     const skip = (page - 1) * limit;

//     const totalCount = await UserModel.find({}).countDocuments();
//     const allEmployees = await UserModel.find({})
//         .populate({
//             path: "department",
//             select: "name active contentPermissions",
//         })
//         .skip(skip)
//         .limit(limit);

//     if (!allEmployees) {
//         return next(new ErrorHandler("No Employees Found", 400));
//     }

//     res.status(200).json({
//         success: true,
//         message: "All Employees Fetched Successfully",
//         allEmployees,
//         limit: limit,
//         skip: skip,
//         totalPages: Math.ceil(totalCount / limit),
//         totalCount,
//     });
// });

// // Logout User
// exports.logoutEmployee = catchAsyncErrors(async (req, res, next) => {
//     res.cookie("token", null, {
//         expires: new Date(Date.now()),
//         httpOnly: true,
//     });
//     res.status(200).json({
//         success: true,
//         message: "Logout Successfully",
//     });
// });

// // Forget Password User
// exports.forgotPasswordEmployee = catchAsyncErrors(async (req, res, next) => {
//     const employee = await UserModel.findOne({ email: req.body.email });

//     if (!employee) {
//         return next(new ErrorHandler("User Not Found", 404));
//     }

//     // getForgetPasswordToken
//     const resetToken = employee.getForgetPasswordToken();
//     await employee.save({ validateBeforeSave: false });

//     try {
//         res.status(200).json({
//             success: true,
//             message: "Forgot Password reset Token Generated Succssfully",
//             resetToken,
//         });
//     } catch (error) {
//         employee.forgotPasswordToken = undefined;
//         employee.forgotPasswordTokenExpiry = undefined;

//         await employee.save({ validateBeforeSave: false });
//         return next(new ErrorHandler(error.message, 500));
//     }
// });

// // Reset Password User
// exports.resetPasswordEmployee = catchAsyncErrors(async (req, res, next) => {
//     const resetToken = req.params.token;
//     // Creating Token Hash Received from the User
//     const forgotPasswordToken = crypto
//         .createHash("sha256")
//         .update(resetToken)
//         .digest("hex");

//     const employee = await UserModel.findOne({
//         forgotPasswordToken,
//         forgotPasswordTokenExpiry: { $gt: Date.now() },
//     });

//     if (!employee) {
//         return next(
//             new ErrorHandler(
//                 "Reset Password Token is Invalid or has been Expired",
//                 404
//             )
//         );
//     }

//     if (req.body.password !== req.body.confirmPassword) {
//         return next(new ErrorHandler("Password Doesn't Match", 404));
//     }

//     employee.password = req.body.password;
//     employee.forgotPasswordToken = undefined;
//     employee.forgotPasswordTokenExpiry = undefined;

//     await employee.save();
//     sendToken(employee, 200, res);
// });

// // Get User Details
// exports.getSingleEmployeeDetails = catchAsyncErrors(async (req, res, next) => {
//     const url = req.protocol + "://" + req.get("host");
//     const employeeId = req.params.employeeId;
//     const employee = await UserModel.findById(employeeId)
//         .populate({
//             path: "department",
//             select: "name active contentPermissions",
//         })
//         .lean();

//     if (!employee) {
//         return next(new ErrorHandler("User not found or exisits", 404));
//     }

//     if (employee?.image) {
//         employee.image = `${url}/public${employee?.image}`;
//     }

//     const modulePermissionList = [];
//     const modulesList = await Module.find({}).lean();

//     for (const moduleItem of modulesList) {
//         const modulePermissionForEmployee = await EmployeePermission.findOne({
//             moduleId: moduleItem._id,
//             employeeId: employee._id,
//         });

//         let permission = {
//             id: moduleItem._id,
//             name: moduleItem.name,
//             view: false,
//             add: false,
//             edit: false,
//             delete: false,
//             download: false,
//         };

//         if (modulePermissionForEmployee) {
//             permission = {
//                 id: moduleItem._id,
//                 name: moduleItem.name,
//                 ...modulePermissionForEmployee.permission,
//             };
//         }
//         modulePermissionList.push(permission);
//     }

//     const employeeData = {
//         ...employee,
//         modulePermissionList,
//     };

//     res.status(200).json({
//         success: true,
//         message: "User Details are Fetched Successfully",
//         employee: employeeData,
//     });
// });

// // Update User Password
// exports.updateEmployeePassword = catchAsyncErrors(async (req, res, next) => {
//     const employee = await UserModel.findById(req.employee._id).select(
//         "+password"
//     );

//     const isPasswordMatched = await employee.comparePassword(
//         req.body.oldPassword
//     );

//     if (!isPasswordMatched) {
//         return next(new ErrorHandler("Invalid Email or Password!!", 400));
//     }

//     if (req.body.newPassword !== req.body.confirmPassword) {
//         return next(new ErrorHandler("Password Doesn't Matched", 400));
//     }

//     employee.password = req.body.newPassword;

//     await employee.save();
//     sendToken(employee, 200, res);
// });

// // Update User Through Admin
// exports.updateEmployee = catchAsyncErrors(async (req, res, next) => {
//     const employeeId = req.params.employeeId;
//     const {
//         name,
//         phone,
//         countryCode,
//         email,
//         department,
//         password,
//         role,
//         bio,
//         active,
//         permissionType,
//         modulePermissionList,
//     } = req.body;
//     const existingEmployee = await UserModel.findById(employeeId);
//     if (!existingEmployee) {
//         return next(new ErrorHandler("No User Exists or Found", 400));
//     }

//     if (name) existingEmployee.name = name;
//     if (phone) existingEmployee.phone = phone;
//     if (countryCode) existingEmployee.countryCode = countryCode;
//     if (email) existingEmployee.email = email;
//     if (department) existingEmployee.department = department;
//     if (role) existingEmployee.role = role;
//     if (bio) existingEmployee.bio = bio;
//     if (active !== null && active !== undefined) existingEmployee.active = active;
//     if (permissionType) existingEmployee.permissionType = permissionType;

//     // Handling Password Case if Password is Provided Created Hash and Save
//     if (password) existingEmployee.password = password;

//     if (existingEmployee?.permissionType === "custom" && modulePermissionList) {
//         for (const moduleItem of modulePermissionList) {
//             const {
//                 id: moduleId,
//                 view,
//                 add,
//                 edit,
//                 delete: del,
//                 download,
//             } = moduleItem;

//             const existingModulePermission = await EmployeePermission.findOne({
//                 employeeId,
//                 moduleId,
//             });

//             if (existingModulePermission) {
//                 existingModulePermission.permission.view = view;
//                 existingModulePermission.permission.add = add;
//                 existingModulePermission.permission.edit = edit;
//                 existingModulePermission.permission.delete = del;
//                 existingModulePermission.permission.download = download;
//                 await existingModulePermission.save();
//             } else {
//                 await EmployeePermission.create({
//                     employeeId: employeeId,
//                     moduleId: moduleId,
//                     permission: {
//                         add: add,
//                         view: view,
//                         edit: edit,
//                         delete: del,
//                         download: download,
//                     },
//                 });
//             }
//         }
//     }

//     await existingEmployee.save();

//     res.status(200).json({
//         success: true,
//         message: "User is Updated Successfully",
//         existingEmployee,
//     });
// });


module.exports = {
    registerUser,
    verifyRegistrationOTP
}