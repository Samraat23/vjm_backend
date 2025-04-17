const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const { createOrUpdateResetPage, getResetPage, getResetPageForUser } = require("../../controllers/authentication/reset");
const router = express.Router();




const uploadFields = uploadAWS.fields([
  { name: "logoImage" },
  {name: "seoImage", maxCount: 1 }
]);

// OTP Page routes
router.route("/create-or-update").post(uploadFields,
    createOrUpdateResetPage);
router.route("/get").get(getResetPage);
router.route("/get/user").get(getResetPageForUser);

module.exports = router;