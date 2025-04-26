const express = require("express");
const router = express.Router();

// Import config pages of publication related routes
const ebookRoutes = require("@routes/configPages/publication/ebook");
const jeevanSanchetnaRoutes = require("@routes/configPages/publication/jeevanSanchetna");
const newsLetterRoutes = require("@routes/configPages/publication/newsLetter");
const publicationRoutes = require("@routes/configPages/publication/publication");
const spiritualRoutes = require("@routes/configPages/publication/spiritual");

// Use them with their respective sub-paths
router.use("/ebook", ebookRoutes);
router.use("/jeevan-sanchetna", jeevanSanchetnaRoutes);
router.use("/news-letter", newsLetterRoutes);
router.use("/publication", publicationRoutes);
router.use("/spiritual", spiritualRoutes);

module.exports = router;
