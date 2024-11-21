const express = require("express");
const { isAuthenticatedUser } = require("../middlewares/auth");
const {
  createDepartment,
  getAllDepartment,
  updateDepartment,
  deleteDepartment,
} = require("../controllers/departmentController");
const router = express.Router();

// Route For Create Department
router.route("/department/create").post(isAuthenticatedUser, createDepartment);
// Route for Getting All Department
router.route("/department/all").get(getAllDepartment);
// Route for Updating Existing Department
router.route("/department/update/:departmentId").put(isAuthenticatedUser, updateDepartment);
// Route for Deleting Existing Department
router.route("/department/delete/:departmentId").delete(isAuthenticatedUser, deleteDepartment);
module.exports = router;
