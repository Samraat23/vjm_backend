const express = require("express");
const { createCourse, getAllCourses, getSingleCourse, updateSingleCourse } = require("../controllers/courseController");

const router = express.Router();

router.route("/course/new").post(createCourse);
router.route("/courses").get(getAllCourses)
router.route("/course/:id").get(getSingleCourse)
router.route("/course/update/:id").put(updateSingleCourse);

module.exports = router;