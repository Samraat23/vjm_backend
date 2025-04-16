const express = require("express");

const uploadAWS = require("../../../middlewares/s3Config");
const { createOrUpdateWisdomDetailsConfig, getWisdomDetailsConfig } = require("../../../controllers/configPages/wisdom/wisdomDetail");
const router = express.Router();

// Wisdom Prayer Config Page Routes
router.route("/create-or-update").post(
  uploadAWS.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
    { name: "seo_image", maxCount: 1 },
  ]),
  createOrUpdateWisdomDetailsConfig
);
router.route("/get").get(getWisdomDetailsConfig);

module.exports = router;
