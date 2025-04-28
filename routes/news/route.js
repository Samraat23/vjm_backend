const express = require("express");
const router = express.Router();

const featuredStoriesRoutes = require("./featuredStories");
const pressReleaseRoutes = require("./pressRelease");

router.use("/featured-stories", featuredStoriesRoutes);
router.use("/press-release", pressReleaseRoutes);

module.exports = router;
