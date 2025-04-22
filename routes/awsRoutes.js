const express = require("express");
const {
  awsController,
  getPrivateBucketObj,
} = require("@controllers/awsController");
const uploadAWS = require("@middlewares/s3Config");
const router = express.Router();

router
  .route("/upload")
  .post(uploadAWS.fields([{ name: "image" }]), awsController);
router.route("/get_signed_url/:id").get(getPrivateBucketObj);
module.exports = router;
