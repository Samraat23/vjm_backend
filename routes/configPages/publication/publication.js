const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createOrUpdatePublicationPageConfig,
  getPublicationPageConfig,
  getPublicationPageConfigForUser,
} = require("../../../controllers/configPages/publication/publication");
const router = express.Router();
const uploadFields = uploadAWS.fields([]);

// Main Config Book Page Config Routes
router
  .route("/create-or-update")
  .post(uploadAWS.fields([
    { name: "seoImage", maxCount: 1 }
  ]), createOrUpdatePublicationPageConfig);
router.route("/get").get(getPublicationPageConfig);
router.route("/user/get").get(getPublicationPageConfigForUser);

module.exports = router;
