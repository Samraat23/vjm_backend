const express = require("express");
const {
  createAnnuallyCompetition,
  getAnnuallyCompetitionList,
  getSingleAnnuallyCompetition,
  updateAnnuallyCompetition,
  getForUserAnnuallyCompetition,
} = require("@controllers/events/annually/utils/competition");
const uploadAWS = require("@middlewares/s3Config");

const router = express.Router();

const uploadFields = uploadAWS.fields([
  { name: "iconImage", maxCount: 5 },
  { name: "competitionImage", maxCount: 5 },
]);

// Gallery Event List routes
router.route("/create").post(uploadFields, createAnnuallyCompetition);
router.route("/all/:eventId").get(getAnnuallyCompetitionList);
router
  .route("/update/:competitionId")
  .put(uploadFields, updateAnnuallyCompetition);
router.route("/get/:competitionId").get(getSingleAnnuallyCompetition);
router.route("/user/get/:slug").get(getForUserAnnuallyCompetition);

module.exports = router;
