const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createAnnuallyEvent,
  getAnnuallyEventList,
  updateAnnuallyEvent,
  getSingleAnnuallyEventList,
  getAnnuallyEventListForUser,
} = require("../../../controllers/events/annually/list");

const {createHeaderEvent, getAllHeaderList, getSingleHeaderList, UpdateHeader, getHeaderForUser } = require("../../../controllers/events/annually/utils/header");
const { createOverviewEvent, getAllOverviewList, getSingleOverviewList, UpdateOverview } = require("../../../controllers/events/annually/utils/Overview");

const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// Annually Event List
router.route("/create").post(uploadFields, createAnnuallyEvent);
router.route("/all").get(getAnnuallyEventList);
router.route("/update/:eventId").put(uploadFields, updateAnnuallyEvent);
router.route("/get/:eventId").get(getSingleAnnuallyEventList);
router.route("/user/get").get(getAnnuallyEventListForUser);


// Header List
router.route("/header/create").post(uploadFields, createHeaderEvent);
router.route("/header/all/:eventId").get(getAllHeaderList);
router.route("/header/get/:eventId").get(getSingleHeaderList);
router.route("/header/update/:eventId").put(uploadFields, UpdateHeader);
router.route("/header/user/get/:slug").get(getHeaderForUser);

// Overview List
router.route("/overview/create").post(uploadFields,createOverviewEvent);
router.route("/overview/all").get(getAllOverviewList);
router.route("/overview/get/:eventId").get(getSingleOverviewList);
router.route("/overview/update/:eventId").put(uploadFields, UpdateOverview);

module.exports = router;
