const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const { createHeaderEvent, getAllHeaderList, getSingleHeaderList, UpdateHeader, getHeaderForUser } = require("../../../../controllers/events/meditation/utils/header");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// Header List
router.route("/header/create").post(uploadFields, createHeaderEvent);
router.route("/header/all/:eventId").get(getAllHeaderList);
router.route("/header/get/:entityId").get(getSingleHeaderList);
router.route("/header/update/:eventId").put(uploadFields, UpdateHeader);
router.route("/header/user/get/:slug").get(getHeaderForUser);

module.exports = router;