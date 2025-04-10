const express = require("express");
const { createCommonSubEvent, getCommonSubEventList, updateCommonSubEvent, getSingleCommonSubEvent, getUserCommonSubEvent } = require("../../../../controllers/events/monthly/utils/commonSubEvent");
const uploadAWS = require("../../../../middlewares/s3Config");




const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "thumbnailImage", maxCount: 5 }
]);


// Common Sub Event List routes
router.route("/create").post(uploadFields, createCommonSubEvent);
router.route("/all/:eventId").get(getCommonSubEventList);
router.route("/update/:commonId").put(uploadFields, updateCommonSubEvent);
router.route("/get/:commonId").get(getSingleCommonSubEvent);
router.route("/user/get/:slug").get(getUserCommonSubEvent);

module.exports = router;