const express = require("express");
const {
  createOrUpdatePublicationEbookConfig,
  getPublicationEbookConfig,
  getPublicationEbookConfigForUser,
} = require("../../../controllers/configPages/publication/ebook");
const uploadAWS = require("../../../middlewares/s3Config");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);
// E-Book
router
  .route("/create-or-update")
  .post(uploadFields, createOrUpdatePublicationEbookConfig);
router.route("/get").get(getPublicationEbookConfig);
router.route("/user/get").get(getPublicationEbookConfigForUser);

module.exports = router;
