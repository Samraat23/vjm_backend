const express = require("express");
const {
  createCustomEventCompetition,
  getCustomEventCompetitionList,
  getSingleCustomEventCompetition,
  updateCustomEventCompetition,
  getForUserCustomEventCompetition,
} = require("@controllers/events/custom/utils/competition");
const uploadAWS = require("@middlewares/s3Config");

const router = express.Router();

const uploadFields = uploadAWS.fields([
  { name: "iconImage", maxCount: 5 },
  { name: "competitionImage", maxCount: 5 },
]);

// Gallery Event List routes
router.route("/create").post(uploadFields, createCustomEventCompetition);
router.route("/all/:eventId").get(getCustomEventCompetitionList);
router
  .route("/update/:competitionId")
  .put(uploadFields, updateCustomEventCompetition);
router.route("/get/:competitionId").get(getSingleCustomEventCompetition);
router.route("/user/get/:slug").get(getForUserCustomEventCompetition);

module.exports = router;
