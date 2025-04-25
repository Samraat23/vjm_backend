const express = require("express");
const router = express.Router();

// Import config pages of wisdom related routes
const wisdomCategoryRoutes = require("@routes/configPages/wisdom/wisdomCategory");
const wisdomDetailRoutes = require("@routes/configPages/wisdom/wisdomDetail");
const wisdomPageRoutes = require("@routes/configPages/wisdom/wisdomPage");
const wisdomPodcastPageRoutes = require("@routes/configPages/wisdom/wisdomPodcastPage");
const wisdomPrayerRoutes = require("@routes/configPages/wisdom/wisdomPrayer");

// Use them with their respective sub-paths
router.use("/category", wisdomCategoryRoutes);
router.use("/detail", wisdomDetailRoutes);
router.use("/page", wisdomPageRoutes);
router.use("/podcast-page", wisdomPodcastPageRoutes);
router.use("/prayer", wisdomPrayerRoutes);

module.exports = router;
