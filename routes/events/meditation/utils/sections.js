const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");

const { createMeditationEventSection, updateMeditationEventSection, getMeditationEventSection, getMeditationEventSectionList, getMeditationEventSectionForUser } = require("../../../../controllers/events/meditation/utils/sections");

const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router.route("/create").post(uploadFields, createMeditationEventSection);
router.route("/update/:sectionId").put(uploadFields, updateMeditationEventSection);
router.route("/all/:eventId").get(getMeditationEventSectionList);
router.route("/get/:sectionId").get(getMeditationEventSection);
router.route("/user/get/:slug").get(getMeditationEventSectionForUser);

module.exports = router;
