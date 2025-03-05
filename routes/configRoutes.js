const express = require("express");
const upload = require("../middlewares/multerConfig");
const { createOrUpdateWisdomPageConfig, getWisdomPageConfig, getWisdomPageConfigForUser } = require("../controllers/configPages/wisdom/wisdompage");
const { createOrUpdateWisdomPrayerConfig, getWisdomPrayerConfig, getWisdomPrayerConfigForUser } = require("../controllers/configPages/wisdom/wisdomprayer");
const { createOrUpdateWisdomDetailsConfig, getWisdomDetailsConfig } = require("../controllers/configPages/wisdom/wisdomdetail");
const { createOrUpdateWisdomCategoryConfig, getWisdomCategoryConfig, getWisdomCategoryConfigForUser } = require("../controllers/configPages/wisdom/wisdomcategory");
const { createOrUpdateWisdomPodcastPageConfig, getWisdomPodcastPageConfig, getWisdomPodcastPageConfigForUser } = require("../controllers/configPages/wisdom/wisdompodcastpage");
const { createOrUpdateMainPageConfig, getMainPageConfig, getMainPageConfigForUser } = require("../controllers/configPages/yugrishi/config");
const {createorUpdateListPageConfig,getListPageConfig,getListPageConfigForUser}=require("../controllers/configPages/yugrishi/config");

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
router.route("/getwisdompageconfigforuser").get(getWisdomPageConfigForUser);


router.route("/createorupdatewisdomprayer").post(
  upload.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
  ]),
  createOrUpdateWisdomPrayerConfig
);
router.route("/getwisdomprayerconfig").get(getWisdomPrayerConfig);
router.route("/getwisdomprayerconfigforuser").get(getWisdomPrayerConfigForUser);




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
    { name: "advertisement_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
  ]),
  createOrUpdateWisdomCategoryConfig
);
router.route("/getwisdomcategoryconfig").get(getWisdomCategoryConfig);
router.route("/getwisdomcategoryconfigforuser").get(getWisdomCategoryConfigForUser);




router.route("/createorupdatewisdompodcastconfig").post(
  upload.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
  ]),
  createOrUpdateWisdomPodcastPageConfig);

router.route("/getwisdompodcastconfig").get(getWisdomPodcastPageConfig);
router.route("/getwisdompodcastconfigforuser").get(getWisdomPodcastPageConfigForUser);



// Yugrishi Pooja Config Main Page Routes
router.route("/config/create").post(upload.fields([
    { name: "video_banner_image", maxCount: 1 },
    { name: "online_pooja_image", maxCount: 1 },
    { name: "offline_pooja_image", maxCount: 1 },
]), createOrUpdateMainPageConfig);

router.route("/config/get").get(getMainPageConfig)
router.route("/config/get/foruser").get(getMainPageConfigForUser)


// Yugrishi Pooja Config List Routes
router.route("/config/list/create").post(upload.fields([
  { name: "video_banner_image", maxCount: 1 },
  { name: "online_pooja_image", maxCount: 1 },
  { name: "offline_pooja_image", maxCount: 1 },
]), createorUpdateListPageConfig);

router.route("/config/list/get").get(getListPageConfig)
router.route("/config/list/get/foruser").get(getListPageConfigForUser)

module.exports = router;
