const express = require("express");

const uploadAWS = require("../../../middlewares/s3Config");
const { createOrUpdateWisdomPageConfig, getWisdomPageConfig, getWisdomPageConfigForUser } = require("../../../controllers/configPages/wisdom/wisdomPage");

const router = express.Router();

// Wisdom Prayer Config Page Routes
router.route("/create-or-update").post(
  uploadAWS.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
    { name: "seo_image", maxCount: 1 },
  ]),
  createOrUpdateWisdomPageConfig
);
router.route("/get").get(getWisdomPageConfig);
router.route("/get/user").get(getWisdomPageConfigForUser);

module.exports = router;
