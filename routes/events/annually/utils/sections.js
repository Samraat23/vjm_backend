const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const {
  createEventSection,
  updateEventSection,
  getEventSection,
  getAnnuallyEventSections,
} = require("../../../../controllers/events/annually/utils/sections");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router.route("/create").post(uploadFields, createEventSection);
router.route("/update").put(uploadFields, updateEventSection);
router.route("/all/:eventId").get(getAnnuallyEventSections);
router.route("/get/:id").get(getEventSection);

module.exports = router;
