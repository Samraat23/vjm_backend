const express = require("express");

const uploadAWS = require("../../../middlewares/s3Config");
const { createOrUpdateSpecialMainPageConfig, getSpecialEventPageConfig, getSpecialEventConfigBasedOnSlugForUser } = require("../../../controllers/configPages/events/specialMainPage");
const router = express.Router();

// File upload configuration
const uploadFields = uploadAWS.fields([]);

// Feature Stories Config Routes
router
  .route("/create-or-update/:eventId")
  .post(uploadFields, createOrUpdateSpecialMainPageConfig);
router.route("/get/:eventId").get(getSpecialEventPageConfig);

router.route("/user/get/:eventSlug").get(getSpecialEventConfigBasedOnSlugForUser);

module.exports = router;
