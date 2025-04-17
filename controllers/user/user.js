const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const User = require("../../models/user/user");
const crypto = require("crypto");
const ErrorHandler = require("../../utils/errorHandler");
const { sendUserToken } = require("../../utils/jwtToken");
const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_ID);

// Register a New User
const registerUser = catchAsyncErrors(async (req, res, next) => {
  const { name, phone, email, password, confirmPassword } = req.body;
  let existingUser = await User.findOne({ phone });
  if (existingUser && existingUser.isVerified) {
    return next(
      new ErrorHandler(
        "A Verified User already exists with this Mobile Number",
        400
      )
    );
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
      existingUser = await User.create({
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
      return next(
        new ErrorHandler("Password and Confirm Password must match", 400)
      );
    }

    if (existingUser) {
      return next(
        new ErrorHandler("A user already exists with this mobile number", 400)
      );
    }

    existingUser = await User.create({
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
    // user: existingUser,
  });
});

// Controller to Get the User Detail
const getUserDetails = catchAsyncErrors(async (req, res, next) => {
  const user = req.user;

  if (!user) {
    return next(
      new ErrorHandler("Token is Not Valid or No User is Found"),
      401
    );
  }

  res.status(200).json({
    success: true,
    message: "User is Fetched SuccessFully",
    user,
  });
});

// Controller for User Login
const loginUser = catchAsyncErrors(async (req, res, next) => {
  const { phone, email, password } = req.body;

  let existingUser = await User.findOne({ phone }).select("+password");

  if (!existingUser) {
    return next(
      new ErrorHandler("User not Found. Please Register or Sign up First", 400)
    );
  }
  const isIndianUser = phone.startsWith("+91");
  if (isIndianUser) {
    //For Indian User there is no Password
    const otp = "1234";
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    existingUser.otp = otp;
    existingUser.otpExpires = otpExpires;
    await existingUser.save();

    res.status(200).json({
      success: true,
      message: "OTP is Send Successfully",
      user: existingUser,
    });
  } else {
    if (!password) {
      return next(
        new ErrorHandler("Password is Required for Internation User", 400)
      );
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
      // user: existingUser,
    });
  }
});

// Controller for the Verfication User OTP (For Login and Register)
const verifyUserOTP = catchAsyncErrors(async (req, res, next) => {
  const { phone, otp, otpType, email } = req.body;

  if (otpType === "forgot-password") {
    if (!email || !otp || !otpType) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }
  } else {
    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: "Phone and OTP are required",
      });
    }
  }

  let existingUser = null;

  if (otpType === "forgot-password") {
    existingUser = await User.findOne({ email });
  } else {
    existingUser = await User.findOne({ phone });
  }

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

  if (otpType === "forgot-password") {
    // Generate Forgot Password Token
    const forgotPasswordToken = existingUser.getForgetPasswordToken();
    await existingUser.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: "OTP Verified. Use the token to reset your password.",
      forgotPasswordToken,
    });
  } else {
    // Update User as verified and clear OTP fields
    await User.updateOne(
      { phone },
      {
        $set: { isVerified: true },
        $unset: { otp: "", otpExpires: "" }, // Removes OTP fields after verification
      }
    );

    sendUserToken(existingUser, 200, res, "OTP is Verified Successfully");
  }
});

//Controller to Send the Forgot Password OTP and Verification of the req.body Email
const sendForgotPasswordOTP = catchAsyncErrors(async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return res
      .status(400)
      .json({ success: false, message: "Email is Required!" });
  }

  const user = await User.findOne({ email: email });
  if (!user) {
    return res.status(404).json({ success: false, message: "User not Found" });
  }
  if (user.phone.includes("+91")) {
    return res.status(400).json({
      success: false,
      message:
        "Access is restricted for Indian users only. Please log in using OTP for verification.",
    });
  }

  user.otp = "1234";
  user.otpExpires = Date.now() + 10 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    // user,
    message: "OTP sent successfully",
  });
});

// Controller to Reset or Update Password
const resetPassword = catchAsyncErrors(async (req, res, next) => {
  const { token } = req.params;
  const { password, confirmPassword } = req.body;

  if (!password || !confirmPassword) {
    return res
      .status(400)
      .json({ success: false, message: "New password is required" });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Both Password Should Matched",
    });
  }

  // Hash the provided token to compare with stored hashed token
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  // Find user by hashed token and check expiry time
  const user = await User.findOne({
    forgotPasswordToken: hashedToken,
    forgotPasswordTokenExpiry: { $gt: Date.now() },
  });

  if (!user) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid or expired reset token" });
  }

  // Hash & Save New Password
  user.password = password;
  user.forgotPasswordToken = undefined;
  user.forgotPasswordTokenExpiry = undefined;
  await user.save();

  res
    .status(200)
    .json({ success: true, message: "Password reset successfully" });
});

//Controller to Google Login
const googleLogin = catchAsyncErrors(async (req, res, next) => {
  const { token } = req.body;
  console.log("The googleLogin Token value is:", token);
  if (!token) {
    return next(new ErrorHandler("Google token is required", 400));
  }

  let payload;
  console.log("The Process.env.GoogleId value is:", process.env.GOOGLE_ID);
  try {
    // Verify Google token
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_ID,
    });
    payload = ticket.getPayload();
  } catch (error) {
    return next(new ErrorHandler("Invalid Google token", 401));
  }

  console.log("The payload Value is:", payload);

  const { email, given_name, family_name, picture, email_verified, sub } =
    payload;

  // Check if user exists
  let user = await User.findOne({ email });

  if (!user) {
    // Create a new user without requiring a phone
    user = await User.create({
      name: `${given_name} ${family_name || ""}`,
      email,
      image: picture,
      googleId: sub,
      phone: null,
      isVerified: email_verified,
    });
  }

  // Ensure user is verified
  if (!user.isVerified) {
    return next(new ErrorHandler("User is not verified", 401));
  }

  // Send token response
  sendUserToken(user, 200, res);
});

// Controller to check User for Mobile Application

// Check the exists of User with Email
const checkUserExists = catchAsyncErrors(async (req, res, next) => {
  const { email } = req.body;
  let existingUser;

  if (!email || (email && email.trim() === "")) {
    return res
      .status(400)
      .json({ success: false, message: "Email is Required" });
  }

  if (email && email.trim() !== "") {
    existingUser = await User.findOne({ email });
  }

  console.log("existingUser", existingUser);

  if (existingUser) {
    sendUserToken(existingUser, 200, res, "User is Found Successfully");
  } else {
    return res
      .status(404)
      .json({ success: false, message: "User doesn't Exists or Found" });
  }
});

// Social Google Registration for the Application
const googleSocailRegistration = catchAsyncErrors(async (req, res, next) => {
  const { name, email, googleId, picture, email_verified } = req.body;

  if (!name) {
    return next(new ErrorHandler("Name is Required"), 400);
  }
  if (!email) {
    return next(new ErrorHandler("Email is Required"), 400);
  }
  if (!googleId) {
    return next(new ErrorHandler("GoogleId is Required"), 400);
  }
  if (!picture) {
    return next(new ErrorHandler("Picture is Required"), 400);
  }
  if (email_verified === undefined || email_verified === null) {
    return next(new ErrorHandler("Email_Verified is Required", 400));
  }

  if (email_verified === false) {
    return next(new ErrorHandler("User is not verified", 401));
  }

  let existingUser = await User.findOne({ email: email });
  if (existingUser) {
    return next(
      new ErrorHandler("A User is Already Register with this Email ID")
    );
  }

  let user;
  if (!existingUser) {
    // Create a new user without requiring a phone
    user = await User.create({
      name: name || "Unknown User",
      email: email,
      image: picture,
      googleId: googleId,
      phone: null,
      isVerified: email_verified,
    });
  }

  // Send token response
  sendUserToken(user, 200, res);
});

module.exports = {
  registerUser,
  getUserDetails,
  loginUser,
  verifyUserOTP,
  sendForgotPasswordOTP,
  resetPassword,
  googleLogin,
  checkUserExists,
  googleSocailRegistration,
};
