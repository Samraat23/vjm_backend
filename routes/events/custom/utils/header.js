const express = require("express");
const uploadAWS = require("@middlewares/s3Config");
const {
  createHeaderEvent,
  getAllHeaderList,
  getSingleHeaderList,
  UpdateHeader,
  getHeaderForUser,
} = require("@controllers/events/custom/utils/header");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// Header List
router.route("/create").post(uploadFields, createHeaderEvent);
router.route("/all/:eventId").get(getAllHeaderList);
router.route("/get/:entityId").get(getSingleHeaderList);
router.route("/update/:eventId").put(uploadFields, UpdateHeader);
router.route("/user/get/:slug").get(getHeaderForUser);

module.exports = router;
