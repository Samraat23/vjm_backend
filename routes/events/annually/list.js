const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createAnnuallyEvent,
  getAnnuallyEventList,
  updateAnnuallyEvent,
  getSingleAnnuallyEventList,
  getAnnuallyEventListForUser,
} = require("../../../controllers/events/annually/list");

const {createHeaderEvent, getAllHeaderList, getSingleHeaderList, UpdateHeader } = require("../../../controllers/events/annually/utils/header");

const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// Annually Event List
router.route("/create").post(uploadFields, createAnnuallyEvent);
router.route("/all").get(getAnnuallyEventList);
router.route("/update/:eventId").put(uploadFields, updateAnnuallyEvent);
router.route("/get/:eventId").get(getSingleAnnuallyEventList);
router.route("/user/get").get(getAnnuallyEventListForUser);


// Header List
router.route("/header/create").post(createHeaderEvent);
router.route("/header/all").get(getAllHeaderList);
router.route("/header/get/:eventId").get(getSingleHeaderList);
router.route("/header/update/:eventId").put(UpdateHeader);

module.exports = router;
