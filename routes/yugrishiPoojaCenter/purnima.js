const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const {
  createPurnimaList,
  getPurnimaList,
  updatePurnimaList,
  getSinglePurnimaList,
} = require("../../controllers/yugrishiPoojaCenter/purnima");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);
// Yugrishi Pooja Purnima List
router.route("/create").post(uploadFields, createPurnimaList);
router.route("/all").get(getPurnimaList);
router.route("/update/:purnimaId").put(uploadFields, updatePurnimaList);
router.route("/get/:purnimaId").get(getSinglePurnimaList);

module.exports = router;
