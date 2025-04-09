const express = require("express");
const { createOrUpdateSpecialWhyJoin, getSpecialWhyJoin, getForUSerSpecialWhyJoin } = require("../../../../controllers/events/special/utils/whyJoin");
const uploadAWS = require("../../../../middlewares/s3Config");


const router = express.Router();

const uploadFields = uploadAWS.fields([]);


// Slider Event List routes
router.route("/create-or-update/:eventId").post(uploadFields, createOrUpdateSpecialWhyJoin);
router.route("/get/:eventId").get(getSpecialWhyJoin);
router.route("/get/user/:slugId").get(getForUSerSpecialWhyJoin);

module.exports = router;