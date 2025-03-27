// const express = require("express");
// const upload = require("../middlewares/multerConfig");
// const { createFeaturedStoriesList, getAllFeaturedStoriesList, updateFeaturedStoriesList, getSingleFeaturedStories, getAllFeaturedStoriesListForUser, getSingleFeaturedStoriesForUserBasedOnSlug } = require("../controllers/news/featuredStories");
// const { createOrUpdateFeaturedStoriesConfig, getFeaturedStoriesConfig, getFeaturedStoriesConfigForUser } = require("../controllers/configPages/news/featuredStories");
// const { createPressReleaseList, getAllPressReleaseList, updatePressReleaseList, getSinglePressRelease, getAllPressReleaseListForUser, getSinglePressReleaseForUserBasedOnSlug } = require("../controllers/news/pressRelease");
// const { createOrUpdatePressReleaseConfig, getPressReleaseConfig, getPressReleaseConfigForUser } = require("../controllers/configPages/news/pressRelease");
// const router = express.Router();

// // ----------------------------------------------------------config ----------------------------------
// // Featured Stories
// router.route("/news/featuredstories/config/createorupdate").post(
//     upload.fields([
//         { name: "desk_banner_image", maxCount: 5 },
//         { name: "mob_banner_image", maxCount: 5 },
//         { name: "advertisementImage", maxCount: 5 },
//         { name: "app_thumbnail_image", maxCount: 5 },
//         { name: "app_banner_image", maxCount: 5 },
//     ]),
//     createOrUpdateFeaturedStoriesConfig
// );
// router.route("/news/featuredstories/config/get").get(getFeaturedStoriesConfig);
// router.route("/news/featuredstories/config/getforuser").get(getFeaturedStoriesConfigForUser);



// // Press Release
// router.route("/news/pressrelease/config/createorupdate").post(
//     upload.fields([
//         { name: "desk_banner_image", maxCount: 5 },
//         { name: "mob_banner_image", maxCount: 5 },
//         { name: "advertisementImage", maxCount: 5 },
//         { name: "app_thumbnail_image", maxCount: 5 },
//         { name: "app_banner_image", maxCount: 5 },
//     ]),
//     createOrUpdatePressReleaseConfig
// );
// router.route("/news/pressrelease/config/get").get(getPressReleaseConfig);
// router.route("/news/pressrelease/config/getforuser").get(getPressReleaseConfigForUser);

// // ----------------------------------------------------Pages----------------------------------------------

// // featuredstories
// router.route("/news/featuredstories/create").post(upload.fields([ 
//     { name: "thumbnail_image", maxCount: 5 },
// ]), createFeaturedStoriesList);
// router.route("/news/featuredstories/all").get(getAllFeaturedStoriesList);
// router.route("/news/featuredstories/update/:storyId").put(
//     upload.fields([
//         { name: "thumbnail_image", maxCount: 5 },
//     ]),
//     updateFeaturedStoriesList
// );
// router
//     .route("/news/featuredstories/get/:storyId")
//     .get(getSingleFeaturedStories);

// router.route("/news/featuredstories/getforuser").get(getAllFeaturedStoriesListForUser);
// router
//     .route("/news/featuredstories/getforuser/:storyId")
//     .get(getSingleFeaturedStoriesForUserBasedOnSlug);



// // // pressRelease
// router.route("/news/pressrelease/create").post(upload.fields([ 
//     { name: "thumbnail_image", maxCount: 5 },
// ]), createPressReleaseList);
// router.route("/news/pressrelease/all").get(getAllPressReleaseList);
// router.route("/news/pressrelease/update/:storyId").put(
//     upload.fields([
//         { name: "thumbnail_image", maxCount: 5 },
//     ]),
//     updatePressReleaseList
// );
// router
//     .route("/news/pressrelease/get/:storyId")
//     .get(getSinglePressRelease);

// router.route("/news/pressrelease/getforuser").get(getAllPressReleaseListForUser);

// router
//     .route("/news/pressrelease/getforuser/:storyId")
//     .get(getSinglePressReleaseForUserBasedOnSlug);

// module.exports = router;