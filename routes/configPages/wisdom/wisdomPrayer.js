const express = require("express");

const uploadAWS = require("../../../middlewares/s3Config");
const { createOrUpdateWisdomPrayerConfig, getWisdomPrayerConfig, getWisdomPrayerConfigForUser } = require("../../../controllers/configPages/wisdom/wisdomPrayer");
const router = express.Router();

// Wisdom Prayer Config Page Routes
router.route("/create-or-update").post(
    uploadAWS.fields([
      { name: "desk_banner_image", maxCount: 5 },
      { name: "mob_banner_image", maxCount: 5 },
      { name: "app_banner_image", maxCount: 5 },
      { name: "seo_image", maxCount: 1 },
    ]),
    createOrUpdateWisdomPrayerConfig
  );
  router.route("/get").get(getWisdomPrayerConfig);
  router.route("/get/user").get(getWisdomPrayerConfigForUser);


module.exports = router;
