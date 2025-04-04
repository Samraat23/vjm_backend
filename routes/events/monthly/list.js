const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createMonthlyEvent,
  getMonthlyEventList,
  updateMonthlyEvent,
  getSingleMonthlyEventList,
  getMonthlyEventListForUser,
} = require("../../../controllers/events/monthly/list");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// Monthly Event List
router.route("/create").post(uploadFields, createMonthlyEvent);
router.route("/all").get(getMonthlyEventList);
router.route("/update/:eventId").put(uploadFields, updateMonthlyEvent);
router.route("/get/:eventId").get(getSingleMonthlyEventList);
router.route("/user/get").get(getMonthlyEventListForUser);

module.exports = router;
