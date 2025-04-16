const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createOrUpdateWisdomCategoryConfig, getWisdomCategoryConfig, getWisdomCategoryConfigForUser } = require("../../../controllers/configPages/wisdom/wisdomCategory");
const router = express.Router();

// Wisdom Prayer Config Page Routes
router.route("/create-or-update").post(
  uploadAWS.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
    { name: "seo_image", maxCount: 1 },
  ]),
  createOrUpdateWisdomCategoryConfig
);
router.route("/get").get(getWisdomCategoryConfig);
router.route("/get/user").get(getWisdomCategoryConfigForUser);

module.exports = router;
