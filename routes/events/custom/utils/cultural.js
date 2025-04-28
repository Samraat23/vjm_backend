const express = require("express");

const uploadAWS = require("@middlewares/s3Config");
const {
  createCustomEventCultural,
  updateCustomEventCultural,
  getCustomEventCulturalList,
  getSingleCustomEventCultural,
  getForUserCustomEventCultural,
} = require("@controllers/events/custom/utils/cultural");

const router = express.Router();

const uploadFields = uploadAWS.fields([{ name: "culturalImage", maxCount: 5 }]);

// Gallery Event List routes
router.route("/create").post(uploadFields, createCustomEventCultural);
router.route("/all/:eventId").get(getCustomEventCulturalList);
router
  .route("/update/:culturalId")
  .put(uploadFields, updateCustomEventCultural);
router.route("/get/:culturalId").get(getSingleCustomEventCultural);
router.route("/user/get/:slug").get(getForUserCustomEventCultural);

module.exports = router;
