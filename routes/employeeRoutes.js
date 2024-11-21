const express = require("express");
const {
  createEmployee,
  loginEmployee,
  getAllEmployee,
  logoutEmployee,
  forgotPasswordEmployee,
  resetPasswordEmployee,
  getSingleEmployeeDetails,
  updateEmployeePassword,
  updateEmployee,
  deleteEmployee,
} = require("../controllers/employeeController");
const upload = require('../middlewares/multerConfig');
const { isAuthenticatedUser, authorizeRoles } = require("../middlewares/auth");
const router = express.Router();

// Route to create an Employee
router.route("/employee/create").post(upload.fields([{name: "image", maxCount: 1}]),createEmployee);
// Route to Login Employee
router.route("/employee/login").post(loginEmployee);
// Fetch All Employees
router
  .route("/employee/all")
  .get(getAllEmployee);
// Route for Logout Employee
router.route("/employee/logout").get(logoutEmployee);
// Route for Forgot Password Employee
router.route("/employee/forgetpassword").get(forgotPasswordEmployee);
// Route for Reset Password
router.route("/employee/resetpassword/:token").put(resetPasswordEmployee);
// Route for Get Single Employee Details
router.route("/employee/me").get(isAuthenticatedUser, getSingleEmployeeDetails);
// Route for Updating the Employee Password
router
  .route("/employee/updatepassword")
  .put(isAuthenticatedUser, updateEmployeePassword);
// Route for Updating the Exisitng Employee Through Admin
router.route("/employee/:employeeId").put(isAuthenticatedUser, updateEmployee);
// Route for Delete Employee
router.route("/employee/delete/:employeeId").delete(deleteEmployee);
module.exports = router;
