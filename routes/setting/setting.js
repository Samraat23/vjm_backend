const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const { createOrUpdateSetting, getSetting, getSettingForUser, getCheckAllSlugForHeader } = require("../../controllers/setting/setting");

const router = express.Router();

const uploadFields = uploadAWS.fields([]);

router.route("/create-or-update").post(uploadFields, createOrUpdateSetting);
router.route("/get").get(getSetting);
router.route("/get/user").get(getSettingForUser);
router.route("").get(getCheckAllSlugForHeader)

module.exports = router;
