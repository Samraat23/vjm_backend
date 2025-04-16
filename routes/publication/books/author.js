const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createAuthorList, getAuthor, updateAuthor, getSingleAuthor } = require("../../../controllers/publication/books/author");
const router = express.Router();


// Author Routes For Admin Panel
const uploadFields = uploadAWS.fields([
  { name: "banner_image", maxCount: 5 },
  { name: "thumbnail_image", maxCount: 5 },
  { name: "author_image", maxCount: 5 },
  { name: "mob_banner_image", maxCount:5}
]);

router.route("/create").post(uploadFields, createAuthorList);
router.route("/all").get(getAuthor);
router.route("/update/:authorId").put(uploadFields, updateAuthor);
router.route("/get/:authorId").get(getSingleAuthor);

module.exports = router;
