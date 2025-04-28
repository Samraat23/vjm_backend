const express = require("express");
const uploadAWS = require("@middlewares/s3Config");
const {
  createCustomEventEventSection,
  updateCustomEventEventSection,
  getCustomEventEventSection,
  getCustomEventlyEventSectionList,
  getCustomEventEventSectionForUser,
  createCustomEventSection,
  updateCustomEventSection,
  getCustomEventSection,
  getCustomEventSectionForUser,
  getCustomEventSectionList,
} = require("@controllers/events/custom/utils/sections");

const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router.route("/create").post(uploadFields, createCustomEventSection);
router.route("/update/:sectionId").put(uploadFields, updateCustomEventSection);
router.route("/all/:eventId").get(getCustomEventSectionList);
router.route("/get/:sectionId").get(getCustomEventSection);

router.route("/user/get/:slug").get(getCustomEventSectionForUser);

module.exports = router;
