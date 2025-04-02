const express = require("express");
const { createSliderEvent, getSLiderEventList, getSingleSliderEvent, updateSliderEvent } = require("../../../controllers/events/utils/slider");
const uploadAWS = require("../../../middlewares/s3Config");


const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "sliderImage", maxCount: 5 }
]);


// Slider Event List routes
router.route("/create").post(uploadFields, createSliderEvent);
router.route("/all").get(getSLiderEventList);
router.route("/update/:eventId").put(uploadFields, updateSliderEvent);
router.route("/get/:eventId").get(getSingleSliderEvent);

module.exports = router;