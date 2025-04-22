const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const { createGiftSliderEvent, getGiftSliderEventList, getSingleGiftSliderEvent, updateGiftSliderEvent, getUserGiftSliderEvent } = require("../../../../controllers/events/meditation/utils/giftSlider");



const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "sliderImage", maxCount: 5 }
]);


// Gift Slider Event List routes
router.route("/create").post(uploadFields, createGiftSliderEvent);
router.route("/all/:eventId").get(getGiftSliderEventList);
router.route("/get/:sliderId").get(getSingleGiftSliderEvent);
router.route("/update/:sliderId").put(uploadFields,updateGiftSliderEvent);
router.route("/user/get/:slug").get(getUserGiftSliderEvent);




module.exports = router;