const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createOrUpdatePublicationJeevanSanchetnaConfig,
  getPublicationJeevanSanchetnaConfig,
  getPublicationJeevanSanchetnaConfigForUser,
} = require("../../../controllers/configPages/publication/jeevanSanchetna");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);
// JeevanSanchetna Book Page Config Routes
router
  .route("/create-or-update")
  .post(uploadAWS.fields([
    { name: "seoImage", maxCount: 1 }
  ]), createOrUpdatePublicationJeevanSanchetnaConfig);
router.route("/get").get(getPublicationJeevanSanchetnaConfig);
router.route("/user/get").get(getPublicationJeevanSanchetnaConfigForUser);

module.exports = router;
