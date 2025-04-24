const express = require("express");
const {
  createSliderEvent,
  getSingleSliderEvent,
  updateSliderEvent,
  getSliderEventList,
  getUserSliderEvent,
} = require("@controllers/events/meditation/utils/slider");
const uploadAWS = require("@middlewares/s3Config");
// const uploadAWS = require("@middlewares/s3Config");

const router = express.Router();

const uploadFields = uploadAWS.fields([
  { name: "deskSliderImage", maxCount: 5 },
  { name: "mobSliderImage", maxCount: 5 },
  { name: "appSliderImage", maxCount: 5 },
]);

// Slider Event List routes
router.route("/create").post(uploadFields, createSliderEvent);
router.route("/all/:eventId").get(getSliderEventList);
router.route("/get/:sliderId").get(getSingleSliderEvent);
router.route("/update/:sliderId").put(uploadFields, updateSliderEvent);
router.route("/user/get/:slug").get(getUserSliderEvent);

module.exports = router;
