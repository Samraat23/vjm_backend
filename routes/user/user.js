const express = require("express");
const { registerUser, getUserDetails, verifyUserOTP, loginUser } = require("../../controllers/user/user");
const { isAuthenticatedUser } = require("../../middlewares/auth");
const router = express.Router();

router.route('/register').post(registerUser);
router.route('/verify-otp').post(verifyUserOTP);
router.route('/me').get(isAuthenticatedUser(), getUserDetails);
router.route("/login").post(loginUser);

module.exports = router;