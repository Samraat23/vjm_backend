const express = require("express");
const { createOrUpdatePrivacyPolicys, getPrivacyPolicys, getPrivacyPolicysForUser } = require("../../controllers/pages/privacyPolicy");
const uploadAWS = require("../../middlewares/s3Config");
const router = express.Router();


// privacy Policys
router
  .route("/create-or-update")
  .post(uploadAWS.fields([]),
   createOrUpdatePrivacyPolicys);
router.route("/get").get(getPrivacyPolicys);
router.route("/get/user").get(getPrivacyPolicysForUser);

module.exports = router;