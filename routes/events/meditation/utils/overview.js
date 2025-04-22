const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const { createOrUpdateMeditationOverviewData, getMeditationOverviewData, getMeditationOverviewDataBasedOnSlugForUser } = require("../../../../controllers/events/meditation/utils/overview");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router
  .route("/create-or-update/:eventId")
  .post(uploadFields, createOrUpdateMeditationOverviewData);
router.route("/get/:eventId").get(getMeditationOverviewData);

router
  .route("/user/get/:eventSlug")
  .get(getMeditationOverviewDataBasedOnSlugForUser);

module.exports = router;
