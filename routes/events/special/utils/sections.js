const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");

const { createSpecialEventSection, updateSpecialEventSection, getSpecialEventSection, getSpecialEventSectionList, getSpecialEventSectionForUser } = require("../../../../controllers/events/special/utils/sections");

const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router.route("/create").post(uploadFields, createSpecialEventSection);
router.route("/update/:sectionId").put(uploadFields, updateSpecialEventSection);
router.route("/all/:eventId").get(getSpecialEventSectionList);
router.route("/get/:sectionId").get(getSpecialEventSection);
router.route("/user/get/:slug").get(getSpecialEventSectionForUser);

module.exports = router;
