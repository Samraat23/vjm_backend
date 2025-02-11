const express = require("express");
const upload = require("../middlewares/multerConfig");
const {
  createTag,
  updateTag,
  deleteTag,
  getSingleTag,
  getTags,
  getAllTagsForUser,
} = require("../controllers/tags/tagsController");

const router = express.Router();

router.route("/new").post(upload.fields([]), createTag);
router.route("/update/:id").put(upload.fields([]), updateTag);
router.route("/delete/:id").delete(deleteTag);
router.route("/single/:id").get(getSingleTag);
router.route("/all").get(getTags);


// Routes for User
router.route("/user/all").get(getAllTagsForUser);
module.exports = router;
