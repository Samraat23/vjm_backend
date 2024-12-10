const express = require("express");
const { isAuthenticatedEmployee } = require("../middlewares/auth");
const {
  createModule,
  deleteModule,
  getAllModule,
  updateModule,
  getSingleModule,
} = require("../controllers/moduleController");
const router = express.Router();

// Route for Create a Module
router.route("/module/create").post(createModule);

// Route for Deleting the Module
router
  .route("/module/delete/:moduleId")
  .delete(isAuthenticatedEmployee(), deleteModule);

// Route for Getting All Module
router.route("/module/all").get(getAllModule);

// Route for Updating the Module
router.route("/module/update/:moduleId").put(updateModule);

// Route for Getting the Module
router.route("/module/:moduleid").get(getSingleModule);

module.exports = router;
