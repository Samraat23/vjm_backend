const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createSpecialEvent,
  getSpecialEventList,
  updateSpecialEvent,
  getSingleSpecialEventList,
  getSpecialEventListForUser,
  getSingleSpecialEventForUser,
} = require("../../../controllers/events/special/list");


const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// Special Event List
router.route("/create").post(uploadFields, createSpecialEvent);
router.route("/all").get(getSpecialEventList);
router.route("/update/:eventId").put(uploadFields, updateSpecialEvent);
router.route("/get/:eventId").get(getSingleSpecialEventList);
router.route("/user/get").get(getSpecialEventListForUser);
router.route("/user/get/:slug").get(getSingleSpecialEventForUser);



module.exports = router;
