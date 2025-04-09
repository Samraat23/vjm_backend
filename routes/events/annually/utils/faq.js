const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const { createAnnuallyFAQ, getFAQAnnuallyList, updateFAQAnnually, getSingleFAQAnnually, getUserFAQAnnually } = require("../../../../controllers/events/annually/utils/faq");



const router = express.Router();

const uploadFields = uploadAWS.fields([]);


// FAQ Annually List routes
router.route("/create").post(uploadFields,createAnnuallyFAQ);
router.route("/all/:eventId").get(getFAQAnnuallyList);
router.route("/update/:faqId").put(uploadFields,updateFAQAnnually);
router.route("/get/:faqId").get(getSingleFAQAnnually);
router.route("/user/get/:slug").get(getUserFAQAnnually);

module.exports = router;



