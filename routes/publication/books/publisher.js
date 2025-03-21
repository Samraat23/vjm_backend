const express = require("express");
const { createPublisher, updatePublisher, deletePublisher, getSinglePublisher, getPublishers } = require("../../../controllers/publication/books/publisher");
const uploadAWS = require("../../../middlewares/s3Config");
const router = express.Router();

// Publisher
router.route("/new").post(uploadAWS.fields([]), createPublisher);
router.route("/update/:id").put(uploadAWS.fields([]), updatePublisher);
router.route("/delete/:id").delete(deletePublisher);
router.route("/single/:id").get(getSinglePublisher);
router.route("/all").get(getPublishers);

module.exports = router;
