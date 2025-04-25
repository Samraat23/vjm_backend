const express = require("express");
const {
  createMeditationCompetition,
  getMeditationCompetitionList,
  getSingleMeditationCompetition,
  updateMeditationCompetition,
  getForUserMeditationCompetition,
} = require("@controllers/events/meditation/utils/competition");
const uploadAWS = require("@middlewares/s3Config");

const router = express.Router();

const uploadFields = uploadAWS.fields([
  { name: "iconImage", maxCount: 5 },
  { name: "competitionImage", maxCount: 5 },
]);

// Gallery Event List routes
router.route("/create").post(uploadFields, createMeditationCompetition);
router.route("/all/:eventId").get(getMeditationCompetitionList);
router
  .route("/update/:competitionId")
  .put(uploadFields, updateMeditationCompetition);
router.route("/get/:competitionId").get(getSingleMeditationCompetition);
router.route("/user/get/:slug").get(getForUserMeditationCompetition);

module.exports = router;
