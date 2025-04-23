const express = require("express");
const uploadAWS = require("@middlewares/s3Config");
const { getFAQSubEventList, createFAQSubEvent, getSingleFAQSubEvent, updateFAQSubEvent, getUserFAQSubEvent } = require("@controllers/events/monthly/utils/subFaqEvent");

const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// FAQ Event List routes
router.route("/create").post(uploadFields, createFAQSubEvent);
router.route("/all/:subEventId").get(getFAQSubEventList);
router.route("/update/:faqId").put(uploadFields, updateFAQSubEvent);
router.route("/get/:faqId").get(getSingleFAQSubEvent);
router.route("/user/get/:slug").get(getUserFAQSubEvent);

module.exports = router;
