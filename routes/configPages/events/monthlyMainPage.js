const express = require("express");
const {
  createOrUpdateMonthlyEventPageConfig,
  getMonthlyEventPageConfig,
  getMonthlyEventConfigBasedOnSlugForUser,
} = require("../../../controllers/configPages/events/monthlyMainPage");
const uploadAWS = require("../../../middlewares/s3Config");
const router = express.Router();

// File upload configuration
const uploadFields = uploadAWS.fields([]);

// Feature Stories Config Routes
router
  .route("/create-or-update/:eventId")
  .post(uploadFields, createOrUpdateMonthlyEventPageConfig);
router.route("/get/:eventId").get(getMonthlyEventPageConfig);

router.route("/user/get/:eventSlug").get(getMonthlyEventConfigBasedOnSlugForUser);

module.exports = router;
