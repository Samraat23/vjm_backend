const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createCalender, getCalenderList, updateCalender, getSingleCalender } = require("../../../controllers/events/utils/calender");




const router = express.Router();

const uploadFields = uploadAWS.fields([]);



// Calender Event List routes
router.route("/create").post(uploadFields,createCalender);
router.route("/all").get(getCalenderList);
router.route("/update/:calenderId").put(uploadFields,updateCalender);
router.route("/get/:calenderId").get(getSingleCalender);

module.exports = router;



