const express = require("express");
const {
  createAnnuallyCultural,
  getAnnuallyCulturalList,
  getSingleAnnuallyCultural,
  updateAnnuallyCultural,
  getForUserAnnuallyCultural,
} = require("@controllers/events/annually/utils/cultural");
const uploadAWS = require("@middlewares/s3Config");

const router = express.Router();

const uploadFields = uploadAWS.fields([{ name: "culturalImage", maxCount: 5 }]);

// Gallery Event List routes
router.route("/create").post(uploadFields, createAnnuallyCultural);
router.route("/all/:eventId").get(getAnnuallyCulturalList);
router.route("/update/:culturalId").put(uploadFields, updateAnnuallyCultural);
router.route("/get/:culturalId").get(getSingleAnnuallyCultural);
router.route("/user/get/:slug").get(getForUserAnnuallyCultural);

module.exports = router;
