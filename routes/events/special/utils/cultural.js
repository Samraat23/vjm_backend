const express = require("express");
const { createSpecialCultural, getSpecialCulturalList, getSingleSpecialCultural, updateSpecialCultural, getForUSerSpecialCultural } = require("../../../../controllers/events/special/utils/cultural");
const uploadAWS = require("../../../../middlewares/s3Config");


const router = express.Router();

const uploadFields = uploadAWS.fields([
    {name: "culturalImage", maxCount: 5},
]);


// Gallery Event List routes
router.route("/create").post(uploadFields, createSpecialCultural);
router.route("/all/:eventId").get(getSpecialCulturalList);
router.route("/update/:culturalId").put(uploadFields, updateSpecialCultural);
router.route("/get/:culturalId").get(getSingleSpecialCultural);
router.route("/user/get/:slug").get(getForUSerSpecialCultural)

module.exports = router;