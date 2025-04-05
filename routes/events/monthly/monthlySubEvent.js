const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createMonthlySubEvent,
  getMonthlySubEventList,
  updateMonthlySubEvent,
  getSingleMonthlySubEventList,
  getUserMonthlySubEventList,
} = require("../../../controllers/events/monthly/subEventList");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// Monthly Sub Event List
router.route("/create").post(uploadFields, createMonthlySubEvent);
router.route("/all/:eventId").get(getMonthlySubEventList);
router.route("/update/:eventId").put(uploadFields, updateMonthlySubEvent);
router.route("/get/:subEventId").get(getSingleMonthlySubEventList);
router.route("/user/get/:eventId").get(getUserMonthlySubEventList);

module.exports = router;
