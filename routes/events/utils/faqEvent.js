const express = require("express");
const { createFAQEvent, getFAQEventList, updateFAQEvent, getSingleFAQEvent } = require("../../../controllers/events/utils/faqEvent");
const uploadAWS = require("../../../middlewares/s3Config");


const router = express.Router();

const uploadFields = uploadAWS.fields([]);


console.log("api called")
// FAQ Event List routes
router.route("/create").post(uploadFields,createFAQEvent);
router.route("/all").get(getFAQEventList);
router.route("/update/:eventId").put(uploadFields,updateFAQEvent);
router.route("/get/:eventId").get(getSingleFAQEvent);

module.exports = router;



