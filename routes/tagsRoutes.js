const express = require("express");

const {
  getTags,
  createTag,
  getSingleTag,
  deleteTag,
  updateTag,
} = require("../controllers/tagsController");
const upload = require("../middlewares/multerConfig");

const router = express.Router();

router.route("/new").post(upload.fields([]), createTag);
router.route("/update/:id").put(upload.fields([]), updateTag);
router.route("/delete/:id").delete(deleteTag);
router.route("/single/:id").get(getSingleTag);
router.route("/all").get(getTags);
module.exports = router;
