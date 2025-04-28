const express = require("express");
const uploadAWS = require("@middlewares/s3Config");
const {
  createOrUpdateCustomEventPageConfig,
  getCustomEventPageConfig,
  getCustomEventConfigBasedOnSlugForUser,
} = require("@controllers/configPages/events/customMainPage");

const router = express.Router();

// File upload configuration
const uploadFields = uploadAWS.fields([]);

// custom main page Config Routes
router
  .route("/create-or-update/:eventId")
  .post(uploadFields, createOrUpdateCustomEventPageConfig);
router.route("/get/:eventId").get(getCustomEventPageConfig);

router
  .route("/user/get/:eventSlug")
  .get(getCustomEventConfigBasedOnSlugForUser);

module.exports = router;
