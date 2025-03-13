
const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const UserModel = require("../../models/user/user");
const crypto = require("crypto");
const ErrorHandler = require("../../utils/errorHandler")
const { sendUserToken } = require("../../utils/jwtToken");

// Register a New User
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

// Controller to Get the User Detail
const getUserDetails = catchAsyncErrors(async (req, res, next) => {
    const user = req.user;

    if (!user) {
        return next(new ErrorHandler("Token is Not Valid or No User is Found"), 401);
    };

    res.status(200).json({
        success: true,
        message: "User is Fetched SuccessFully",
        user,
    })
})

// Controller for User Login
const loginUser = catchAsyncErrors(async (req, res, next) => {
    const { phone, email, password } = req.body;

    console.log("The phone value is:", phone, password);

    let existingUser = await UserModel.findOne({ phone }).select('+password');
    console.log("The existingUser value is:", existingUser);

    if (!existingUser) {
        return next(new ErrorHandler("User not Found. Please Register or Sign up First", 400));
    }
    const isIndianUser = phone.startsWith("+91");
    if (isIndianUser) {
        //For Indian User there is no Password
        const otp = '1234';
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

        existingUser.otp = otp;
        existingUser.otpExpires = otpExpires;
        await existingUser.save();

        res.status(200).json({
            success: true,
            message: "OTP is Send Successfully",
            user: existingUser
        })
    } else {
        if (!password) {
            return next(new ErrorHandler("Password is Required for Internation User", 400));
        }

        const isPasswordMatched = await existingUser.comparePassword(password);
        if (!isPasswordMatched) {
            return next(new ErrorHandler("Password is Incorrect", 400));
        }

        const otp = "1234";
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

        existingUser.otp = otp;
        existingUser.otpExpires = otpExpires;
        await existingUser.save();

        res.status(200).json({
            success: true,
            message: "OTP is Send Successfully",
            user: existingUser
        })
    }
})


// Controller for the Verfication User OTP
const verifyUserOTP = catchAsyncErrors(async (req, res, next) => {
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
            $set: { isVerified: true },
            $unset: { otp: "", otpExpires: "" }, // Removes OTP fields after verification
        }
    );

    sendUserToken(existingUser, 200, res, "OTP is Verified Successfully");
})



module.exports = {
    registerUser,
    getUserDetails,
    loginUser,
    verifyUserOTP
}