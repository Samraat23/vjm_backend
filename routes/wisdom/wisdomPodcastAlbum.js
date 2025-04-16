const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const {
  createWisdomPodcastAlbumList,
  getWisdomPodcastAlbumList,
  updateWisdomPodcastAlbum,
  getSingleWisdomPodcastAlbum,
  getWisdomPodcastAlbumListForUser,
  getSinglePodcastAlbumBasedOnSlug,
  getSingleAlbumEpisodeBasedOnSlug,
} = require("../../controllers/wisdom/wisdomPodcastAlbum");
const router = express.Router();

const uploadFields = uploadAWS.fields([
  { name: "desk_banner_image", maxCount: 1 },
  { name: "mob_banner_image", maxCount: 1 },
  { name: "thumbnail_image", maxCount: 1 },
  { name: "trailer_thumbnail_image", maxCount: 1 },
  { name: "seo_image", maxCount: 1 },
]);
// Wisdom Podcast Album List Route's
router.route("/create").post(uploadFields, createWisdomPodcastAlbumList);
router.route("/all").get(getWisdomPodcastAlbumList);
router
  .route("/update/:podcastAlbumId")
  .put(uploadFields, updateWisdomPodcastAlbum);
router.route("/get/:podcastAlbumId").get(getSingleWisdomPodcastAlbum);

// Podcast Album List Routes for the User End
router.route("/user/all").get(getWisdomPodcastAlbumListForUser);
router.route("/user/:podcastAlbumSlug").get(getSinglePodcastAlbumBasedOnSlug);
router.route("/user/:parentSlug/:episodeSlug").get(getSingleAlbumEpisodeBasedOnSlug);

module.exports = router;
