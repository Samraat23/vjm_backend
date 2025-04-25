const express = require("express");
const uploadAWS = require("@middlewares/s3Config");
const {
  createOrUpdateSpecialOverviewData,
  getSpecialOverviewData,
  getSpecialOverviewDataBasedOnSlugForUser,
} = require("@controllers/events/special/utils/overview");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router
  .route("/create-or-update/:eventId")
  .post(uploadFields, createOrUpdateSpecialOverviewData);
router.route("/get/:eventId").get(getSpecialOverviewData);

router
  .route("/user/get/:eventSlug")
  .get(getSpecialOverviewDataBasedOnSlugForUser);

module.exports = router;
