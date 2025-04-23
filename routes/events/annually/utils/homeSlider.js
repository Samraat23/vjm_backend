const express = require("express");

const uploadAWS = require("@middlewares/s3Config");
const { createSliderEvent, getSliderEventList,
  getSingleSliderEvent,
  updateSliderEvent,
  getUserSliderEvent } = require("@controllers/events/annually/utils/homeSlider");
// const uploadAWS = require("@middlewares/s3Config");

const router = express.Router();

const uploadFields = uploadAWS.fields([{ name: "sliderImage", maxCount: 5 }]);

// Slider Event List routes
router.route("/create").post(uploadFields, createSliderEvent);
router.route("/all/:eventId").get(getSliderEventList);
router.route("/get/:sliderId").get(getSingleSliderEvent);
router.route("/update/:sliderId").put(uploadFields, updateSliderEvent);
router.route("/user/get/:slug").get(getUserSliderEvent);

module.exports = router;
