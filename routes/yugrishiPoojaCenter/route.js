const express = require("express");
const router = express.Router();

// Import all yugrishi Pooja Center related routes
const categoryRoutes = require("./category");
const eventRoutes = require("./event");
const faqRoutes = require("./faq");
const itemsRoutes = require("./items");
const listRoutes = require("./list");
const purnimaRoutes = require("./purnima");
const sliderRoutes = require("./slider");

// Use them with their respective sub-paths
router.use("/category", categoryRoutes);
router.use("/event", eventRoutes);
router.use("/faq", faqRoutes);
router.use("/items", itemsRoutes);
router.use("/list", listRoutes);
router.use("/purnima", purnimaRoutes);
router.use("/slider", sliderRoutes);

module.exports = router;
