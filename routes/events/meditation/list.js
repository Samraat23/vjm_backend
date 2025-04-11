const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createMeditationEvent, getMeditationEventList, updateMeditationEvent, getSingleMeditationEventList, getMeditationEventListForUser } = require("../../../controllers/events/meditation/list");

const router = express.Router();
const uploadFields = uploadAWS.fields([]);

router.route("/create").post(uploadFields, createMeditationEvent);
router.route("/all").get(getMeditationEventList);
router.route("/update/:eventId").put(uploadFields, updateMeditationEvent);
router.route("/get/:eventId").get(getSingleMeditationEventList);
router.route("/user/get/").get(getMeditationEventListForUser)


module.exports = router;