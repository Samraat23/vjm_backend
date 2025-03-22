const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const {
  createPoojaEvent,
  getPoojaEventList,
  updatePoojaEvent,
  getSinglePoojaEvent,
} = require("../../controllers/yugrishiPoojaCenter/event");
const router = express.Router();

const uploadFields = uploadAWS.fields([
  { name: "desk_banner_image", maxCount: 1 },
  { name: "mob_banner_image", maxCount: 1 },
  { name: "thumbnail_image", maxCount: 1 },
]);

// Yugrishi Pooja Event List
router.route("/create").post(uploadFields, createPoojaEvent);
router.route("/all").get(getPoojaEventList);
router.route("/update/:eventId").put(uploadFields, updatePoojaEvent);
router.route("/get/:eventId").get(getSinglePoojaEvent);

module.exports = router;
