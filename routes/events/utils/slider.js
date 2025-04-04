const express = require("express");
const { createSliderEvent, getSingleSliderEvent, updateSliderEvent, getSliderEventList, getUserSliderEvent } = require("../../../controllers/events/utils/slider");
const uploadAWS = require("../../../middlewares/s3Config");


const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "sliderImage", maxCount: 5 }
]);


// Slider Event List routes
router.route("/create").post(uploadFields, createSliderEvent);
router.route("/all").get(getSliderEventList);
router.route("/get/:sliderId").get(getSingleSliderEvent);
router.route("/user/get/:eventId").get(getUserSliderEvent);
router.route("/update/:sliderId").put(uploadFields,updateSliderEvent);

module.exports = router;