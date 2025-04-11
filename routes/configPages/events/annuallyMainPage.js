const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createOrUpdateAnnuallyEventPageConfig, getAnnuallyEventPageConfig, getAnnuallyEventConfigBasedOnSlugForUser } = require("../../../controllers/configPages/events/annuallyMainPage");

const router = express.Router();

// File upload configuration
const uploadFields = uploadAWS.fields([]);

// annually main page Config Routes
router
  .route("/create-or-update/:eventId")
  .post(uploadFields, createOrUpdateAnnuallyEventPageConfig);
router.route("/get/:eventId ").get(getAnnuallyEventPageConfig);

router.route("/user/get/:eventSlug").get(getAnnuallyEventConfigBasedOnSlugForUser);

module.exports = router;
