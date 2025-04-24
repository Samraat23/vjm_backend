const express = require("express");
const {
  createSliderSubEvent,
  getSliderSubEventList,
  getSingleSliderSubEvent,
  updateSliderSubEvent,
  deleteSliderSubEvent,
} = require("@controllers/events/monthly/utils/subEventSlider");
const uploadAWS = require("@middlewares/s3Config");

const router = express.Router();

const uploadFields = uploadAWS.fields([{ name: "sliderImage", maxCount: 5 },
  { name: "appImage", maxCount: 5 },
  { name: "webMobImage", maxCount: 5 }
]);

// Slider Sub Event List routes
router.route("/create").post(uploadFields, createSliderSubEvent);
router.route("/all/:subEventId").get(getSliderSubEventList);
router.route("/update/:sliderId").put(uploadFields, updateSliderSubEvent);
router.route("/delete/:id").delete(deleteSliderSubEvent);
router.route("/get/:sliderId").get(getSingleSliderSubEvent);

module.exports = router;
