const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const { createSubEventSchedule, getSubEventScheduleList, updateSubEventSchedule, getSingleSubEventScheduleList } = require("../../../../controllers/events/monthly/utils/subEventSchedule");
const router = express.Router();


const uploadFields = uploadAWS.fields([ { name: "logoImage", maxCount: 5 }]);

// Monthly Sub Event List
router.route("/create").post(uploadFields, createSubEventSchedule);
router.route("/all/:subEventId").get(getSubEventScheduleList);
router.route("/update/:scheduleId").put(uploadFields, updateSubEventSchedule);
router.route("/get/:scheduleId").get(getSingleSubEventScheduleList);
// router.route("/user/get/:eventId").get(getUserMonthlySubEventList);



module.exports = router;
