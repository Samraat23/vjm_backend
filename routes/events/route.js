const express = require("express");
const router = express.Router();

// Import all Custom Event Routes
const customBenefitRoutes = require("./custom/utils/benefits");
const customCompetitionRoutes = require("./custom/utils/competiton");
const customCulturalRoutes = require("./custom/utils/cultural");
const customFaqRoutes = require("./custom/utils/faq");
const customGalleryRoutes = require("./custom/utils/gallery");
const customGiftRoutes = require("./custom/utils/gift");
const customHeaderRoutes = require("./custom/utils/header");
const customOverviewRoutes = require("./custom/utils/overview");
const customSectionRoutes = require("./custom/utils/sections");
const customSliderRoutes = require("./custom/utils/slider");
const customTestimonialRoutes = require("./custom/utils/testimonial");
// Main Custom Event
const customEventRoutes = require("./custom/list");

// Use them with their respective sub-paths
router.use("/benefit", customBenefitRoutes);
router.use("/competition", customCompetitionRoutes);
router.use("/cultural", customCulturalRoutes);
router.use("/faq", customFaqRoutes);
router.use("/gallery", customGalleryRoutes);
router.use("/gift", customGiftRoutes);
router.use("/header", customHeaderRoutes);
router.use("/overview", customOverviewRoutes);
router.use("/section", customSectionRoutes);
router.use("/slider", customSliderRoutes);
router.use("/testimonial", customTestimonialRoutes);
router.use("/custom/list", customEventRoutes);

module.exports = router;
