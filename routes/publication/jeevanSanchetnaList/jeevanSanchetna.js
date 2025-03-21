const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createJeevanSanchetnaList,
  getAllJeevanSanchetnaList,
  updateJeevanSanchetnaList,
  getSingleJeevanSanchetna,
  getSingleJeevanSanchetnaForUser,
} = require("../../../controllers/publication/jeevansanchetna/jeevanSanchetna");
const router = express.Router();

const uploadFields = uploadAWS.fields([
  { name: "thumbnail_image", maxCount: 1 },
]);

// Jeevan Sanchetna List Routes
router.route("/create").post(uploadFields, createJeevanSanchetnaList);
router.route("/all").get(getAllJeevanSanchetnaList);
router.route("/update/:jeevanId").put(uploadFields, updateJeevanSanchetnaList);
router.route("/get/:jeevanId").get(getSingleJeevanSanchetna);
router.route("/user/get").get(getSingleJeevanSanchetnaForUser);

module.exports = router;
