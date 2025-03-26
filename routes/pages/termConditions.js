const express = require("express");
const { createOrUpdateTermConditions, getTermConditions, getTermConditionsForUser } = require("../../controllers/pages/termConditions");
const uploadAWS = require("../../middlewares/s3Config");
const router = express.Router();


// term Conditions
router
  .route("/create-or-update")
  .post(uploadAWS.fields([]),
  createOrUpdateTermConditions);
router.route("/get").get(getTermConditions);
router.route("/get/user").get(getTermConditionsForUser);

module.exports = router;