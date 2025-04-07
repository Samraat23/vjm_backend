const express = require("express");
const { getUpcomingProgramList, createUpcomingProgram, getSingleUpcomingProgram, updateUpcomingProgram, getUserUpcomingProgram } = require("../../../../controllers/events/monthly/utils/upcomingProgram");
const uploadAWS = require("../../../../middlewares/s3Config");



const router = express.Router();

const uploadFields = uploadAWS.fields([]);



// upcoming program Event List routes
router.route("/create").post(uploadFields,createUpcomingProgram);
router.route("/all").get(getUpcomingProgramList);
router.route("/update/:programId").put(uploadFields,updateUpcomingProgram);
router.route("/get/:programId").get(getSingleUpcomingProgram);
router.route("/user/get/:slug").get(getUserUpcomingProgram);

module.exports = router;



