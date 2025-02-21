const express = require("express");

const upload = require("../middlewares/multerConfig");
const { createOrUpdateSetting, getSetting, getSettingForUser } = require("../controllers/settinglogo/settingController");
const router = express.Router();


router.route("/setting/createOrUpdateSetting").post(upload.fields([ 
    { name: "dark_logo", maxCount: 1 }, 
    { name: "light_logo", maxCount: 1 },
    { name: "fav_icon", maxCount: 1 },
    { name: "advertisement_image", maxCount: 1 },
]),createOrUpdateSetting);

router.route("/setting/getSetting").get(getSetting)
router.route("/setting/getSettingforuser").get(getSettingForUser)

module.exports = router;