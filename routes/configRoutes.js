const express = require("express");
const {
  createOrUpdateWisdomPageConfig,
  getWisdomPageConfig,
  getWisdomPrayerConfig,
  createOrUpdateWisdomPrayerConfig,
  getWisdomDetailsConfig,
  getWisdomCategoryConfig,
  createOrUpdateWisdomCategoryConfig,
  createOrUpdateWisdomDetailsConfig,
  createOrUpdateWisdomPodcastPageConfig,
  getWisdomPodcastPageConfig,
} = require("../controllers/configController");
const upload = require("../middlewares/multerConfig");
const router = express.Router();

router.route("/createorupdatewisdompage").post(
  upload.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
  ]),
  createOrUpdateWisdomPageConfig
);
router.route("/getwisdompageconfig").get(getWisdomPageConfig);

router.route("/createorupdatewisdomprayer").post(
  upload.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
  ]),
  createOrUpdateWisdomPrayerConfig
);
router.route("/getwisdomprayerconfig").get(getWisdomPrayerConfig);

router.route("/createorupdatewisdomdetails").post(
  upload.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
  ]),
  createOrUpdateWisdomDetailsConfig
);
router.route("/getwisdomdetailsconfig").get(getWisdomDetailsConfig);

router.route("/createorupdatewisdomcategory").post(
  upload.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
  ]),
  createOrUpdateWisdomCategoryConfig
);

router.route("/getwisdomcategoryconfig").get(getWisdomCategoryConfig);

router.route("/createorupdatewisdompodcastconfig").post(
  upload.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
  ]),
  createOrUpdateWisdomPodcastPageConfig
);

router.route("/getwisdompodcastconfig").get(getWisdomPodcastPageConfig);


module.exports = router;
