const express = require("express");
const { registerUser, verifyRegistrationOTP } = require("../../controllers/user/user");
const router = express.Router();

router.route('/register').post(registerUser);
router.route('/register/verify-otp').post(verifyRegistrationOTP);

module.exports = router;