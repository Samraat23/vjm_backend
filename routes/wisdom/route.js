const express = require("express");
const router = express.Router();

const wisdomCategoryRoutes = require("./wisdomCategory");
const wisdomListRoutes = require("./wisdomList");
const wisdomPodcastAlbumRoutes = require("./wisdomPodcastAlbum");
const wisdomPodcastAlbumEpisodeRotes = require("./wisdomPodcastAlbumEpisode");
const youtubeShortsRoutes = require("./youtubeShorts");

router.use("/category", wisdomCategoryRoutes);
router.use("/list", wisdomListRoutes);
router.use("/podcast-album", wisdomPodcastAlbumRoutes);
router.use("/podcast-album-episode", wisdomPodcastAlbumEpisodeRotes);
router.use("/youtube-shorts", youtubeShortsRoutes);

module.exports = router;
