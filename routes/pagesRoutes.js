const express = require("express");
const upload = require("../middlewares/multerConfig");
const { createOrUpdateBanner, getBanner, getBannerForUser } = require("../controllers/pages/secions/banner");
const router = express.Router();

router.route("/pages/createorupdatebanner").post(
    upload.fields([
      { name: "background_img", maxCount: 5 },
      { name: "meditation_img", maxCount: 5 },
      { name: "right_image", maxCount: 5 },
      { name: "single_image", maxCount: 5 },
      { name: "maharaj_ji_img", maxCount: 5 },
      { name: "laptop", maxCount: 5 },
    ]),
    createOrUpdateBanner
  );
  router.route("/pages/getbanner").get(getBanner);
  router.route("/pages/getbannerforuser").get(getBannerForUser);

//   router.route("/getwisdompageconfigforuser").get(getWisdomPageConfigForUser);

module.exports = router;