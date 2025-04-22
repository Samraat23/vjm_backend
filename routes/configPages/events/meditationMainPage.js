const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createOrUpdateMeditationEventPageConfig, getMeditationEventPageConfig, getMeditationEventConfigBasedOnSlugForUser } = require("../../../controllers/configPages/events/meditationMainPage");

const router = express.Router();

// File upload configuration
const uploadFields = uploadAWS.fields([]);

// meditation main page Config Routes
router
  .route("/create-or-update/:eventId")
  .post(uploadFields, createOrUpdateMeditationEventPageConfig);
router.route("/get/:eventId").get(getMeditationEventPageConfig);

router.route("/user/get/:eventSlug").get(getMeditationEventConfigBasedOnSlugForUser);

module.exports = router;
