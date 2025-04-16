const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const { createOrUpdateForgotPage, getForgotPage, getForgotPageForUser } = require("../../controllers/authentication/forgot");
const router = express.Router();




const uploadFields = uploadAWS.fields([
  { name: "logoImage" },
  {name: "seoImage", maxCount: 1 }
]);

// OTP Page routes
router.route("/create-or-update").post(uploadFields,
    createOrUpdateForgotPage);
router.route("/get").get(getForgotPage);
router.route("/get/user").get(getForgotPageForUser);

module.exports = router;