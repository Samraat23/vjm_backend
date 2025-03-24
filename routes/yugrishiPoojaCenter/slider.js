const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const {
  createSliderActivity,
  getAllSliderActivityList,
  updateSliderActivity,
  getSingleSliderActivity,
  getAllSliderActivityListForUser,
  getAllSliderIconList,
  createSliderIcon,
  updateSliderIcon,
  getSingleSliderIcon,
  getAllSliderIconListForUser,
  createHeroSlider,
  getAllHeroSlider,
  getSingleHeroSlider,
  getAllHeroSliderListForUser,
  updateHeroSlider,
} = require("../../controllers/yugrishiPoojaCenter/slider");
const router = express.Router();

// Yugrishi Pooja Slider Activity
router
  .route("/activity/create")
  .post(
    uploadAWS.fields([{ name: "activity_image", maxCount: 1 }]),
    createSliderActivity
  );
router.route("/activity/all").get(getAllSliderActivityList);
router
  .route("/activity/update/:activityId")
  .put(
    uploadAWS.fields([{ name: "activity_image", maxCount: 1 }]),
    updateSliderActivity
  );
router.route("/activity/get/:activityId").get(getSingleSliderActivity);
router.route("/activity/user").get(getAllSliderActivityListForUser);

// Yugrishi Pooja Slider Icon
router
  .route("/icon/create")
  .post(
    uploadAWS.fields([{ name: "icon_image", maxCount: 1 }]),
    createSliderIcon
  );
router.route("/icon/all").get(getAllSliderIconList);
router
  .route("/icon/update/:IconId")
  .put(
    uploadAWS.fields([{ name: "icon_image", maxCount: 1 }]),
    updateSliderIcon
  );
router.route("/icon/get/:IconId").get(getSingleSliderIcon);
router.route("/icon/user").get(getAllSliderIconListForUser);

//  Hero Slider
router
  .route("/hero/create")
  .post(
    uploadAWS.fields([{ name: "banner_image", maxCount: 1 }]),
    createHeroSlider
  );
router.route("/hero/all").get(getAllHeroSlider);
router
  .route("/hero/update/:id")
  .put(
    uploadAWS.fields([{ name: "banner_image", maxCount: 1 }]),
    updateHeroSlider
  );
router.route("/hero/get/:id").get(getSingleHeroSlider);
router.route("/hero/user").get(getAllHeroSliderListForUser);

module.exports = router;
