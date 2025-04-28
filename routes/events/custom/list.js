const express = require("express");
const uploadAWS = require("@middlewares/s3Config");
const {
  createCustomEvent,
  getCustomEventList,
  updateCustomEventList,
  getSingleCustomEventList,
  getCustomEventListForUser,
} = require("@controllers/events/custom/list");

const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// Custom Event List
router.route("/create").post(uploadFields, createCustomEvent);
router.route("/all").get(getCustomEventList);
router.route("/update/:eventId").put(uploadFields, updateCustomEventList);
router.route("/get/:eventId").get(getSingleCustomEventList);
router.route("/user/get").get(getCustomEventListForUser);

module.exports = router;
