const express = require("express");
const { createCourse, getAllCourses, getSingleCourse } = require("../controllers/courseController");

const router = express.Router();

router.route("/course/new").post(createCourse);
router.route("/courses").get(getAllCourses)
router.route("/course/:id").get(getSingleCourse)

module.exports = router;