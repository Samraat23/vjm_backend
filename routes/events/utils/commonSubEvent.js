const express = require("express");
const { createCommonSubEvent, getCommonSubEventList, updateCommonSubEvent, getSingleCommonSubEvent } = require("../../../controllers/events/utils/commonSubEvent");
const uploadAWS = require("../../../middlewares/s3Config");



const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "thumbnailImage", maxCount: 5 }
]);


// Common Sub Event List routes
router.route("/create").post(uploadFields, createCommonSubEvent);
router.route("/all").get(getCommonSubEventList);
router.route("/update/:eventId").put(uploadFields, updateCommonSubEvent);
router.route("/get/:eventId").get(getSingleCommonSubEvent);

module.exports = router;