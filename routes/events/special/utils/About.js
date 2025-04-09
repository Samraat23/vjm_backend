const express = require("express");
const { createAboutEvent, getSingleAboutEvent, updateAboutEvent, getAboutEventList, getUserAboutEvent } = require("../../../../controllers/events/special/utils/About");
const uploadAWS = require("../../../../middlewares/s3Config");
// const uploadAWS = require("../../../middlewares/s3Config");


const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "sideImage", maxCount: 5 }
]);


// About Event List routes
router.route("/create").post(uploadFields, createAboutEvent);
router.route("/all/:eventId").get(getAboutEventList);
router.route("/get/:aboutId").get(getSingleAboutEvent);
router.route("/update/:aboutId").put(uploadFields,updateAboutEvent);
router.route("/user/get/:slug").get(getUserAboutEvent);

module.exports = router;