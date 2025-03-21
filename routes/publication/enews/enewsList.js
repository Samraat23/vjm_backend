const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createEnewsList, getAllEnewsList, updateEnewsList, getSingleEnewsList, getAllEnewsListForUser } = require("../../../controllers/publication/enews/enewsList");
const router = express.Router();

const uploadFields = uploadAWS.fields([
  { name: "thumbnail_image", maxCount: 1 },
  { name: "download_file", maxCount: 1 },
]);

// Enews List Routes
router.route("/create").post(uploadFields, createEnewsList);
router.route("/all").get(getAllEnewsList);
router.route("/update/:enewsId").put(uploadFields, updateEnewsList);
router.route("/get/:enewsId").get(getSingleEnewsList);
router.route("/user/get").get(getAllEnewsListForUser);

module.exports = router;
