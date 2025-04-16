const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const { createOrUpdateOTPPage, getOTPPage, getOTPPageForUser } = require("../../controllers/authentication/otp");
const router = express.Router();




const uploadFields = uploadAWS.fields([
  { name: "logoImage" },
  {name: "seoImage", maxCount: 1 }
]);

// OTP Page routes
router.route("/create-or-update").post(uploadFields,
    createOrUpdateOTPPage);
router.route("/get").get(getOTPPage);
router.route("/get/user").get(getOTPPageForUser);

module.exports = router;