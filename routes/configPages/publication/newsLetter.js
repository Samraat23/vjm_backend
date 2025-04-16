const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createOrUpdatePublicationNewsLetterConfig,
  getPublicationNewsLetterConfig,
  getPublicationNewsLetterConfigForUser,
} = require("../../../controllers/configPages/publication/newsLetter");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);
// JeevanSanchetna Book Page Config Routes
router
  .route("/create-or-update")
  .post(uploadAWS.fields([
    { name: "seoImage", maxCount: 1 }
  ]), createOrUpdatePublicationNewsLetterConfig);
router.route("/get").get(getPublicationNewsLetterConfig);
router.route("/user/get").get(getPublicationNewsLetterConfigForUser);

module.exports = router;
