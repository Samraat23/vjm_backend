const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createOrUpdatePublicationSpiritualConfig,
  getPublicationSpiritualConfig,
  getPublicationSpiritualConfigForUser,
} = require("../../../controllers/configPages/publication/spiritual");
const router = express.Router();
const uploadFields = uploadAWS.fields([]);
router
  .route("/create-or-update")
  .post(uploadAWS.fields([
    { name: "seoImage", maxCount: 1 }
  ]), createOrUpdatePublicationSpiritualConfig);
router.route("/get").get(getPublicationSpiritualConfig);
router.route("/user/get").get(getPublicationSpiritualConfigForUser);

module.exports = router;
