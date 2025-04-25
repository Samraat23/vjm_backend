const express = require("express");
const {
  createMeditationCultural,
  getMeditationCulturalList,
  getSingleMeditationCultural,
  updateMeditationCultural,
  getForUserMeditationCultural,
} = require("@controllers/events/meditation/utils/cultural");
const uploadAWS = require("@middlewares/s3Config");

const router = express.Router();

const uploadFields = uploadAWS.fields([{ name: "culturalImage", maxCount: 5 }]);

// Gallery Event List routes
router.route("/create").post(uploadFields, createMeditationCultural);
router.route("/all/:eventId").get(getMeditationCulturalList);
router.route("/update/:culturalId").put(uploadFields, updateMeditationCultural);
router.route("/get/:culturalId").get(getSingleMeditationCultural);
router.route("/user/get/:slug").get(getForUserMeditationCultural);

module.exports = router;
