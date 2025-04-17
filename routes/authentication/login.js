const express = require("express");
const { createOrUpdateLoginPage, getLoginPage, getLoginPageForUser } = require("../../controllers/authentication/login");
const router = express.Router();
const uploadAWS = require("../../middlewares/s3Config");



const uploadFields = uploadAWS.fields([
  { name: "logoImage" },
  {name: "seoImage", maxCount: 1 }
]);

// Login Page routes
router.route("/create-or-update").post(uploadFields,
  createOrUpdateLoginPage);
router.route("/get").get(getLoginPage);
router.route("/get/user").get(getLoginPageForUser);

module.exports = router;