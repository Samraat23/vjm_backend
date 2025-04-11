const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const {
  createOrUpdateAnnualOverviewData,
  getAnnualOverviewData,
  getAnnualOverviewDataBasedOnSlugForUser,
} = require("../../../../controllers/events/annually/utils/OverviewList");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router
  .route("/create-or-update/:eventId")
  .post(uploadFields, createOrUpdateAnnualOverviewData);
router.route("/get/:eventId").get(getAnnualOverviewData);

router
  .route("/user/get/:eventSlug")
  .get(getAnnualOverviewDataBasedOnSlugForUser);

module.exports = router;
