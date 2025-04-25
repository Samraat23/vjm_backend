const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createOrUpdateSpecialEventPageConfig, getSpecialEventPageConfig, getSpecialEventConfigBasedOnSlugForUser } = require("../../../controllers/configPages/events/specialMainPage");

const router = express.Router();

// File upload configuration
const uploadFields = uploadAWS.fields([]);

// special main page Config Routes
router
  .route("/create-or-update/:eventId")
  .post(uploadFields, createOrUpdateSpecialEventPageConfig);
router.route("/get/:eventId").get(getSpecialEventPageConfig);

router.route("/user/get/:eventSlug").get(getSpecialEventConfigBasedOnSlugForUser);

module.exports = router;
