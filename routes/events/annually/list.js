const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createAnnuallyEvent,
  getAnnuallyEventList,
  updateAnnuallyEvent,
  getSingleAnnuallyEventList,
  getAnnuallyEventListForUser,
} = require("../../../controllers/events/annually/list");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// Annually Event List
router.route("/create").post(uploadFields, createAnnuallyEvent);
router.route("/all").get(getAnnuallyEventList);
router.route("/update/:eventId").put(uploadFields, updateAnnuallyEvent);
router.route("/get/:eventId").get(getSingleAnnuallyEventList);
router.route("/user/get").get(getAnnuallyEventListForUser);

module.exports = router;
