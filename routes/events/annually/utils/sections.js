const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const {
  createAnnualEventSection,
  updateAnnualEventSection,
  getAnnualEventSection,
  getAnnuallyEventSectionList,
  getAnnualEventSectionForUser,
} = require("../../../../controllers/events/annually/utils/sections");

const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router.route("/create").post(uploadFields, createAnnualEventSection);
router.route("/update/:sectionId").put(uploadFields, updateAnnualEventSection);
router.route("/all/:eventId").get(getAnnuallyEventSectionList);
router.route("/get/:sectionId").get(getAnnualEventSection);

router.route("/user/get/:slug").get(getAnnualEventSectionForUser);

module.exports = router;
