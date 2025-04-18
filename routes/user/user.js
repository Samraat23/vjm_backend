const express = require("express");
const {
  registerUser,
  getUserDetails,
  verifyUserOTP,
  loginUser,
  sendForgotPasswordOTP,
  resetPassword,
  googleLogin,
  checkUserExists,
  googleSocailRegistration,
} = require("../../controllers/user/user");
const { isAuthenticatedUser } = require("../../middlewares/auth");
const router = express.Router();

router.route("/register").post(registerUser);
router.route("/verify-otp").post(verifyUserOTP);
router.route("/me").get(isAuthenticatedUser(), getUserDetails);
router.route("/login").post(loginUser);
router.route("/forgot-password/otp").post(sendForgotPasswordOTP);
router.route("/update-password/:token").post(resetPassword);
router.route("/google-login").post(googleLogin);
router.route("/check-existence").post(checkUserExists);
router.route("/google-social-registration").post(googleSocailRegistration);

module.exports = router;
