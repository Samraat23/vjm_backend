const express = require("express");
const { createFAQEvent, getFAQEventList, updateFAQEvent, getSingleFAQEvent, getUserFAQEvent } = require("../../../../controllers/events/meditation/utils/faqEvent");
const uploadAWS = require("../../../../middlewares/s3Config");



const router = express.Router();

const uploadFields = uploadAWS.fields([]);


// FAQ Event List routes
router.route("/create").post(uploadFields,createFAQEvent);
router.route("/all/:eventId").get(getFAQEventList);
router.route("/update/:faqId").put(uploadFields,updateFAQEvent);
router.route("/get/:faqId").get(getSingleFAQEvent);
router.route("/user/get/:slug").get(getUserFAQEvent);

module.exports = router;



