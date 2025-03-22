// const express = require("express");
// const upload = require("../middlewares/multerConfig");
// const { createWisdomCategory, getWisdomCategory, updateWisdomCategory, getSingleWisdomCategory, getWisdomCategoryForUser } = require("../controllers/wisdom/wisdomCategory");
// const { createWisdomList, getWisdomList, updateWisdomList, getSingleWisdomList, getAllWisdomPodcastAlbumList, getSingleWisdomListBasedOnSlug, getSingleWisdomCategoryTypeData } = require("../controllers/wisdom/wisdomList");
// const { createWisdomPodcastAlbumList, getWisdomPodcastAlbumList, updateWisdomPodcastAlbum, getSingleWisdomPodcastAlbum, getWisdomPodcastAlbumListForUser, getSinglePodcastAlbumBasedOnSlug, getSingleAlbumEpisodeBasedOnSlug } = require("../controllers/wisdom/wisdomPodcastAlbum");
// const { getSingleWisdomPodcastEpisode, updateWisdomPodcastEpisode, getWisdomPodcastEpisodeList, createWisdomPodcastEpisodeList } = require("../controllers/wisdom/wisdomPodcastAlbumEpisode");
// const { createYoutubeShortsList, getYoutubeShorts, getSingleYoutubeShorts, updateYoutubeShorts, getAllYoutubeShortsListForUser } = require("../controllers/wisdom/youtubeShorts");
// const router = express.Router();

// // Wisdom Category Route's
// router.route("/category/create").post(
//   upload.fields([
//     { name: "logo_image", maxCount: 5 },
//     { name: "banner_image", maxCount: 5 },
//     { name: "thumbnail_image", maxCount: 5 },
//   ]),
//   createWisdomCategory
// );
// router.route("/category/all").get(getWisdomCategory);
// router.route("/category/update/:categoryId").put(
//   upload.fields([
//     { name: "logo_image", maxCount: 5 },
//     { name: "banner_image", maxCount: 5 },
//     { name: "thumbnail_image", maxCount: 5 },
//   ]),
//   updateWisdomCategory
// );
// router.route("/category/get/:categoryId").get(getSingleWisdomCategory);
// router.route("/category/count/:categoryId").get(getSingleWisdomCategoryTypeData);

// // Wisdom List Routes
// router.route("/list/create").post(
//   upload.fields([
//     { name: "logo_image", maxCount: 5 },
//     { name: "banner_image", maxCount: 5 },
//     { name: "thumbnail_image", maxCount: 5 },
//   ]),
//   createWisdomList
// );
// router.route("/list/all").get(getWisdomList);
// router.route("/list/update/:listId").put(
//   upload.fields([
//     { name: "banner_image", maxCount: 5 },
//     { name: "thumbnail_image", maxCount: 5 },
//   ]),
//   updateWisdomList
// );
// router.route("/list/get/:listId").get(getSingleWisdomList);

// // Wisdom Podcast Album List Route's
// router.route("/podcast/album/create").post(
//   upload.fields([
//     { name: "desk_banner_image", maxCount: 5 },
//     { name: "mob_banner_image", maxCount: 5 },
//     { name: "thumbnail_image", maxCount: 5 },
//     { name: "trailer_thumbnail_image", maxCount: 5 },
//   ]),
//   createWisdomPodcastAlbumList
// );
// router.route("/podcast/album/all").get(getWisdomPodcastAlbumList);
// router.route("/podcast/album/update/:podcastAlbumId").put(
//   upload.fields([
//     { name: "desk_banner_image", maxCount: 5 },
//     { name: "mob_banner_image", maxCount: 5 },
//     { name: "thumbnail_image", maxCount: 5 },
//     { name: "trailer_thumbnail_image", maxCount: 5 },
//   ]),
//   updateWisdomPodcastAlbum
// );
// router
//   .route("/podcast/album/get/:podcastAlbumId")
//   .get(getSingleWisdomPodcastAlbum);

// // Wisdom Podcast Episode Routes
// router.route("/podcast/album/list/create").post(
//   upload.fields([
//     { name: "episodeLogo_image", maxCount: 5 },
//     { name: "banner_image", maxCount: 5 },
//     { name: "thumbnail_image", maxCount: 5 },
//   ]),
//   createWisdomPodcastEpisodeList
// );
// router.route("/podcast/album/list/all").get(getWisdomPodcastEpisodeList);
// router.route("/podcast/album/episode/update/:episodeId").put(
//   upload.fields([
//     { name: "episodeLogo_image", maxCount: 5 },
//     { name: "banner_image", maxCount: 5 },
//     { name: "thumbnail_image", maxCount: 5 },
//   ]),
//   updateWisdomPodcastEpisode
// );
// router
//   .route("/podcast/album/list/get/:episodeId")
//   .get(getSingleWisdomPodcastEpisode);



// // Author Route
// router.route("/youtubeShorts/create").post(
//   upload.fields([
//       { name: "thumbnail_image", maxCount: 5 },
//   ]),
//   createYoutubeShortsList)

// router.route("/youtubeShorts/all").get(getYoutubeShorts);
// router.route("/youtubeshortsforuser/all").get(getAllYoutubeShortsListForUser);

// router.route("/youtubeShorts/update/:youtubeShortsId").put(
//   upload.fields([
//       { name: "thumbnail_image", maxCount: 5 },
//   ]), updateYoutubeShorts
// )

// router.route("/youtubeShorts/get/:youtubeShortsId").get(getSingleYoutubeShorts)




// // Routes for the User End
// router.route("/all").get(getAllWisdomPodcastAlbumList);
// router.route("/single/:wisdomListSlug").get(getSingleWisdomListBasedOnSlug);
// router.route("/category/user/all").get(getWisdomCategoryForUser);
// // Podcast Album List Routes for the User End
// router.route("/podcast/all").get(getWisdomPodcastAlbumListForUser);
// router.route("/podcast/album/:podcastAlbumSlug").get(getSinglePodcastAlbumBasedOnSlug);
// router.route("/podcast/episode/:parentSlug/:episodeSlug").get(getSingleAlbumEpisodeBasedOnSlug);

// module.exports = router;
