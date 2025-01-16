const express = require("express");
const {
  createOrUpdateWisdomPageConfig,
  getWisdomPageConfig,
} = require("../controllers/configController");
const upload = require("../middlewares/multerConfig");
const router = express.Router();

router.route("/createorupdatewisdompage").post(
  upload.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
  ]),
  createOrUpdateWisdomPageConfig
);
router.route("/getwisdompageconfig").get(getWisdomPageConfig);
module.exports = router;
