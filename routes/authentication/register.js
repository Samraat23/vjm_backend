const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const { createOrUpdateRegisterPage, getRegisterPage, getRegisterPageForUser } = require("../../controllers/authentication/register");
const router = express.Router();




const uploadFields = uploadAWS.fields([
  { name: "logoImage" },
  {name: "seoImage", maxCount: 1 }
]);

// Register Page routes
router.route("/create-or-update").post(uploadFields,
    createOrUpdateRegisterPage);
router.route("/get").get(getRegisterPage);
router.route("/get/user").get(getRegisterPageForUser);

module.exports = router;