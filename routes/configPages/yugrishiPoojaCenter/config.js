const express = require("express");
const uploadAWS = require("@middlewares/s3Config");
const {
  createOrUpdateMainPageConfig,
  getMainPageConfig,
  getMainPageConfigForUser,
  createOrUpdateListPageConfig,
  getListPageConfig,
  getListPageConfigForUser,
} = require("@controllers/configPages/yugrishiPoojaCenter/config");
const router = express.Router();

const uploadFields = uploadAWS.fields([]);

// Yugrishi Pooja Config Main Page Routes
router
  .route("/main/create")
  .post(
    uploadAWS.fields([{ name: "seoImage", maxCount: 1 }]),
    createOrUpdateMainPageConfig
  );
router.route("/main/get").get(getMainPageConfig);
router.route("/main/get/user").get(getMainPageConfigForUser);

// Yugrishi Pooja Config List Routes
router
  .route("/list/create")
  .post(
    uploadAWS.fields([{ name: "seoImage", maxCount: 1 }]),
    createOrUpdateListPageConfig
  );
router.route("/list/get").get(getListPageConfig);
router.route("/list/get/user").get(getListPageConfigForUser);

module.exports = router;
