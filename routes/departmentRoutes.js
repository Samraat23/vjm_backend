const express = require("express");
const { isAuthenticatedEmployee } = require("../middlewares/auth");
const {
  createDepartment,
  getAllDepartment,
  updateDepartment,
  deleteDepartment,
  getSingleDepartment,
} = require("../controllers/departmentController");
const router = express.Router();

// Route For Create Department
router.route("/department/create").post(createDepartment);
// Route for Getting All Department
router.route("/department/all").get(getAllDepartment);
// Route for Updating Existing Department
router.route("/department/update/:departmentId").put(updateDepartment);
// Route for Deleting Existing Department
router.route("/department/delete/:departmentId").delete(deleteDepartment);
// Get Single Department
router.route("/department/get/:departmentId").get(getSingleDepartment);
module.exports = router;
