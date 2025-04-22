const express = require("express");
const {
  createCourse,
  getAllCourses,
  getSingleCourse,
  updateSingleCourse,
  deleteSingleCourse,
} = require("@controllers/courseController");
const upload = require("@middlewares/multerConfig");

const router = express.Router();

router.route("/course/new").post(
  upload.fields([
    { name: "web_eng_img", maxCount: 1 },
    { name: "web_hin_img", maxCount: 1 },
    { name: "web_eng_audio", maxCount: 1 },
    { name: "web_hin_audio", maxCount: 1 },
  ]),
  createCourse
);
router.route("/courses").get(getAllCourses);
router.route("/course/:id").get(getSingleCourse);
router.route("/course/update/:id").put(updateSingleCourse);
router.route("/course/delete/:id").delete(deleteSingleCourse);

module.exports = router;
