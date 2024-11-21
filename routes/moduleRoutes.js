const express = require("express");
const { isAuthenticatedUser } = require("../middlewares/auth");
const {
  createModule,
  deleteModule,
} = require("../controllers/moduleController");
const router = express.Router();

// Route for Create a Module
router.route("/module/create").post(isAuthenticatedUser, createModule);

// Route for Deleting the Module
router.route("/module/delete/:moduleId").delete(isAuthenticatedUser, deleteModule);

module.exports = router;
