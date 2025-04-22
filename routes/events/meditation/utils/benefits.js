const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const { createBenefitsSliderEvent, getBenefitsSliderEventList, getSingleBenefitsSliderEvent, updateBenefitsSliderEvent, getUserBenefitsSliderEvent } = require("../../../../controllers/events/meditation/utils/benefits");



const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "logoImage", maxCount: 5 }
]);


// Benefits Slider Event List routes
router.route("/create").post(uploadFields, createBenefitsSliderEvent);
router.route("/all/:eventId").get(getBenefitsSliderEventList);
router.route("/get/:sliderId").get(getSingleBenefitsSliderEvent);
router.route("/update/:sliderId").put(uploadFields, updateBenefitsSliderEvent);
router.route("/user/get/:slug").get(getUserBenefitsSliderEvent);




module.exports = router;


