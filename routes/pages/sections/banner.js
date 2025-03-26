const express = require("express");
const router = express.Router();
const { createOrUpdateBanner, getBanner, getBannerForUser } = require("../../../controllers/pages/sections/banner");
const uploadAWS = require("../../../middlewares/s3Config");



// Banner Page
router.route("/create-or-update").post(
  uploadAWS.fields([]),
  createOrUpdateBanner
);
router.route("/get").get(getBanner);
router.route("/get/user").get(getBannerForUser);

module.exports = router;
