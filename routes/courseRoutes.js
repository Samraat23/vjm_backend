const express = require("express");
const { createCourse, getAllCourses } = require("../controllers/courseController");

const router = express.Router();

router.route("/course/new").post(createCourse);
router.route("/courses").get(getAllCourses)

module.exports = router;