const express = require("express");
const { getUpcomingProgramList, createUpcomingProgram, getSingleUpcomingProgram, updateUpcomingProgram } = require("../../../controllers/events/utils/upcomingProgram");
const uploadAWS = require("../../../middlewares/s3Config");



const router = express.Router();

const uploadFields = uploadAWS.fields([]);



// upcoming program Event List routes
router.route("/create").post(uploadFields,createUpcomingProgram);
router.route("/all").get(getUpcomingProgramList);
router.route("/update/:eventId").put(uploadFields,updateUpcomingProgram);
router.route("/get/:eventId").get(getSingleUpcomingProgram);

module.exports = router;



