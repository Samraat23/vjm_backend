const express = require("express");
const {
  createSliderEvent,
  getSingleSliderEvent,
  updateSliderEvent,
  getSliderEventList,
  getUserSliderEvent,
  deleteSliderEvent,
} = require("@controllers/events/monthly/utils/slider");
const uploadAWS = require("@middlewares/s3Config");
// const uploadAWS = require("@middlewares/s3Config");

const router = express.Router();

const uploadFields = uploadAWS.fields([
{ name: "sliderImage", maxCount: 5 },
{ name: "appImage", maxCount: 5 },
{ name: "webAppImage", maxCount: 5 }
]);


// Slider Event List routes
router.route("/create").post(uploadFields, createSliderEvent);
router.route("/all/:eventId").get(getSliderEventList);
router.route("/get/:sliderId").get(getSingleSliderEvent);
router.route("/update/:sliderId").put(uploadFields, updateSliderEvent);
router.route("/delete/:id").delete(deleteSliderEvent);
router.route("/user/get/:slug").get(getUserSliderEvent);

module.exports = router;
