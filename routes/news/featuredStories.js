const express = require("express");
const {
  createOrUpdateFeaturedStoriesConfig,
  getFeaturedStoriesConfig,
  getFeaturedStoriesConfigForUser,
} = require("@controllers/configPages/news/featuredStories");
const {
  createFeaturedStoriesList,
  getAllFeaturedStoriesList,
  updateFeaturedStoriesList,
  getSingleFeaturedStories,
  getAllFeaturedStoriesListForUser,
  getSingleFeaturedStoriesForUserBasedOnSlug,
  getCombinedFeaturedAndPressContent,
} = require("@controllers/news/featuredStories");
const uploadAWS = require("@middlewares/s3Config");
const router = express.Router();

// File upload configuration
const uploadFields = uploadAWS.fields([
  { name: "deskBannerImage" },
  { name: "mobBannerImage" },
  { name: "advertisementImage" },
  { name: "appThumbnailImage" },
  { name: "appBannerImage" },
]);

// Feature Stories Config Routes
router
  .route("/config/create-or-update")
  .post(
    uploadAWS.fields([{ name: "seoImage", maxCount: 1 }]),
    createOrUpdateFeaturedStoriesConfig
  );
router.route("/config/get").get(getFeaturedStoriesConfig);

//Feature Stories List Admin Routes
router.route("/create").post(
  uploadAWS.fields([
    { name: "thumbnailImage", maxCount: 5 },
    { name: "seoImage", maxCount: 1 },
  ]),
  createFeaturedStoriesList
);
router.route("/all").get(getAllFeaturedStoriesList);
router.route("/update/:storyId").put(
  uploadAWS.fields([
    { name: "thumbnailImage", maxCount: 5 },
    { name: "seoImage", maxCount: 1 },
  ]),
  updateFeaturedStoriesList
);
router.route("/get/:storyId").get(getSingleFeaturedStories);

//Feature Stories Route for User
router.route("/config/user").get(getFeaturedStoriesConfigForUser);
router.route("/all/user").get(getAllFeaturedStoriesListForUser);
router.route("/combine-latest/user").get(getCombinedFeaturedAndPressContent);
router.route("/user/:storyId").get(getSingleFeaturedStoriesForUserBasedOnSlug);

module.exports = router;
