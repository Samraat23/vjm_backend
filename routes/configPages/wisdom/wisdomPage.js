const express = require("express");

const uploadAWS = require("@middlewares/s3Config");
const {
  createOrUpdateWisdomPageConfig,
  getWisdomPageConfig,
  getWisdomPageConfigForUser,
} = require("@controllers/configPages/wisdom/wisdomPage");

const router = express.Router();

// Wisdom Prayer Config Page Routes
router.route("/create-or-update").post(
  uploadAWS.fields([
    // Web images
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "advertisement_image", maxCount: 5 },
    { name: "seoImage", maxCount: 1 },
    
    // App section images - using exact field names from the model
    { name: "thumbnailImage", maxCount: 10 }, // Used for all app thumbnailImage fields
  ]),
  createOrUpdateWisdomPageConfig
);
router.route("/get").get(getWisdomPageConfig);
router.route("/get/user").get(getWisdomPageConfigForUser);

module.exports = router;