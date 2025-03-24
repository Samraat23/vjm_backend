const express = require("express");
const upload = require("../middlewares/multerConfig");
const {
  createOrUpdateTermConditions,
  getTermConditions,
  getTermConditionsForUser,
} = require("../controllers/pages/termConditions");
const {
  createOrUpdatePrivacyPolicys,
  getPrivacyPolicys,
  getPrivacyPolicysForUser,
} = require("../controllers/pages/privacyPolicy");
const {
  createOrUpdateBanner,
  getBanner,
  getBannerForUser,
} = require("../controllers/pages/sections/banner");
const router = express.Router();

// Bnner Page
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

// termConditions
router
  .route("/pages/termconditions/create")
  .post(upload.fields([]), createOrUpdateTermConditions);
router.route("/pages/termconditions/get").get(getTermConditions);
router.route("/pages/termconditionsforuser").get(getTermConditionsForUser);

// privacyPolicys
router
  .route("/pages/privacypolicys/create")
  .post(upload.fields([]), createOrUpdatePrivacyPolicys);
router.route("/pages/privacypolicys/get").get(getPrivacyPolicys);
router.route("/pages/privacypolicysforuser").get(getPrivacyPolicysForUser);

module.exports = router;
