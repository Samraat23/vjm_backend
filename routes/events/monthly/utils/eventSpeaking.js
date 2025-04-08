const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const {
  createEventSpeaking,
  getEventSpeakingList,
  updateEventSpeaking,
  getSingleEventSpeakingList,
} = require("../../../../controllers/events/monthly/utils/eventSpeaking");
const router = express.Router();

const uploadFields = uploadAWS.fields([{ name: "logoImage", maxCount: 5 }]);

// Monthly Sub Event List
router.route("/create").post(uploadFields, createEventSpeaking);
router.route("/all/:subEventId").get(getEventSpeakingList);
router.route("/update/:speakingId").put(uploadFields, updateEventSpeaking);
router.route("/get/:speakingId").get(getSingleEventSpeakingList);
// router.route("/user/get/:eventId").get();

module.exports = router;
