const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const {
  createPurnimaList,
  getPurnimaList,
  updatePurnimaList,
  getSinglePurnimaList,
} = require("../../controllers/yugrishiPoojaCenter/purnima");
const {
  createYugrishiPoojaFaq,
  getAllYugrishiPoojaFaq,
  updateYugrishiPoojaFaq,
  getSingleYugrishiPoojaFaq,
  getYugrishiPoojaFAQForUser,
} = require("../../controllers/yugrishiPoojaCenter/faq");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router.route("/create").post(uploadFields, createYugrishiPoojaFaq);
router.route("/all").get(getAllYugrishiPoojaFaq);
router.route("/update/:id").put(uploadFields, updateYugrishiPoojaFaq);
router.route("/get/:id").get(getSingleYugrishiPoojaFaq);
router.route("/user/get").get(getYugrishiPoojaFAQForUser);

module.exports = router;
