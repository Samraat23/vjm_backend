const express = require("express");
const uploadAWS = require("@middlewares/s3Config");
const {
  createCustomEventFAQ,
  getFAQCustomEventList,
  updateFAQCustomEvent,
  getSingleFAQCustomEvent,
  getUserFAQCustomEvent,
  getFAQCustomList,
  updateFAQCustom,
  getSingleFAQCustom,
  getUserFAQCustom,
} = require("@controllers/events/custom/utils/faq");

const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// FAQ CustomEvent List routes
router.route("/create").post(uploadFields, createCustomEventFAQ);
router.route("/all/:eventId").get(getFAQCustomList);
router.route("/update/:faqId").put(uploadFields, updateFAQCustom);
router.route("/get/:faqId").get(getSingleFAQCustom);
router.route("/user/get/:slug").get(getUserFAQCustom);

module.exports = router;
