const express = require("express");
const uploadAWS = require("@middlewares/s3Config");
const {
  createOrUpdateCustomEventOverviewData,
  getCustomEventOverviewData,
  getCustomEventOverviewDataBasedOnSlugForUser,
} = require("@controllers/events/custom/utils/overview");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router
  .route("/create-or-update/:eventId")
  .post(uploadFields, createOrUpdateCustomEventOverviewData);
router.route("/get/:eventId").get(getCustomEventOverviewData);

router
  .route("/user/get/:eventSlug")
  .get(getCustomEventOverviewDataBasedOnSlugForUser);

module.exports = router;
