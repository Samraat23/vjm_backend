const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const {
    createWisdomPodcastEpisodeList,
    getWisdomPodcastEpisodeList,
    updateWisdomPodcastEpisode,
    getSingleWisdomPodcastEpisode,
} = require("../../controllers/wisdom/wisdomPodcastAlbumEpisode");
const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "episodeLogo_image", maxCount: 1 },
    { name: "banner_image", maxCount: 1 },
    { name: "thumbnail_image", maxCount: 1 },
    { name: "seo_image", maxCount: 1 },
    { name: "mob_banner_image", maxCount: 1 },
]);

// Wisdom Podcast Episode Routes
router.route("/create").post(uploadFields, createWisdomPodcastEpisodeList);
router.route("/all").get(getWisdomPodcastEpisodeList);
router.route("/update/:episodeId").put(uploadFields, updateWisdomPodcastEpisode);
router.route("/get/:episodeId").get(getSingleWisdomPodcastEpisode);

module.exports = router;
