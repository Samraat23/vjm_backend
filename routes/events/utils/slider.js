const express = require("express");
const { createSliderEvent, getSingleSliderEvent, updateSliderEvent, getSliderEventList } = require("../../../controllers/events/utils/slider");
const uploadAWS = require("../../../middlewares/s3Config");


const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "sliderImage", maxCount: 5 }
]);


// Slider Event List routes
router.route("/create").post(uploadFields, createSliderEvent);
router.route("/all").get(getSliderEventList);
router.route("/update/:sliderId").put(uploadFields, updateSliderEvent);
router.route("/get/:sliderId").get(getSingleSliderEvent);

module.exports = router;