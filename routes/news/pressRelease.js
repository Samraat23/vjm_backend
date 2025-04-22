const express = require("express");
const {
  createOrUpdatePressReleaseConfig,
  getPressReleaseConfig,
  getPressReleaseConfigForUser,
} = require("@controllers/configPages/news/pressRelease");
const {
  createPressReleaseList,
  getAllPressReleaseList,
  updatePressReleaseList,
  getSinglePressRelease,
  getAllPressReleaseListForUser,
  getSinglePressReleaseForUserBasedOnSlug,
} = require("@controllers/news/pressRelease");
const router = express.Router();
const uploadAWS = require("@middlewares/s3Config");

// File upload configuration
const uploadFields = uploadAWS.fields([
  { name: "deskBannerImage" },
  { name: "mobBannerImage" },
  { name: "advertisementImage" },
  { name: "appThumbnailImage" },
  { name: "appBannerImage" },
]);

// Press Release Config Route
router
  .route("/config/create-or-update")
  .post(
    uploadAWS.fields([{ name: "seoImage", maxCount: 1 }]),
    createOrUpdatePressReleaseConfig
  );
router.route("/config/get").get(getPressReleaseConfig);

//Press Release List Admin Route
router.route("/create").post(
  uploadAWS.fields([
    { name: "thumbnailImage", maxCount: 5 },
    { name: "seoImage", maxCount: 1 },
  ]),
  createPressReleaseList
);
router.route("/all").get(getAllPressReleaseList);
router
  .route("/update/:storyId")
  .put(
    uploadAWS.fields([
      { name: "thumbnailImage" },
      { name: "seoImage", maxCount: 1 },
    ]),
    updatePressReleaseList
  );
router.route("/get/:storyId").get(getSinglePressRelease);

// Press Release Route for User
router.route("/config/user").get(getPressReleaseConfigForUser);
router.route("/all/user").get(getAllPressReleaseListForUser);
router.route("/user/:storyId").get(getSinglePressReleaseForUserBasedOnSlug);

module.exports = router;
