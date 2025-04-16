const express = require("express");

const uploadAWS = require("../../../middlewares/s3Config");
const { createOrUpdateWisdomPodcastPageConfig, getWisdomPodcastPageConfig, getWisdomPodcastPageConfigForUser } = require("../../../controllers/configPages/wisdom/wisdomPodcastPage");
const router = express.Router();

// Wisdom Prayer Config Page Routes
router.route("/create-or-update").post(
    uploadAWS.fields([
      { name: "desk_banner_image", maxCount: 5 },
      { name: "mob_banner_image", maxCount: 5 },
      { name: "app_banner_image", maxCount: 5 },
      { name: "seo_image", maxCount: 1 },
    ]),
    createOrUpdateWisdomPodcastPageConfig
  );
  router.route("/get").get(getWisdomPodcastPageConfig);
  router.route("/get/user").get(getWisdomPodcastPageConfigForUser);


module.exports = router;
