const express = require("express");
const router = express.Router();

// Import all auth-related routes
const loginRoutes = require("./login");
const registerRoutes = require("./register");
const otpRoutes = require("./otp");
const forgotRoutes = require("./forgot");
const resetRoutes = require("./reset");

// Use them with their respective sub-paths
router.use("/login", loginRoutes);
router.use("/register", registerRoutes);
router.use("/otp", otpRoutes);
router.use("/forgot-password", forgotRoutes);
router.use("/reset-password", resetRoutes);

module.exports = router;
