const express = require("express");
const router = express.Router();
const uploadAWS = require("../../../middlewares/s3Config");
const { createBookList, getAllBookList, updateBookList, getSingleBookList, getPublicationBookListForUser, getSingleBookForUserBasedOnSlug } = require("../../../controllers/publication/books/bookList");

const uploadFields = uploadAWS.fields([
  { name: "desk_banner_image", maxCount: 5 },
  { name: "mob_banner_image", maxCount: 5 },
  { name: "thumbnail_image", maxCount: 5 },
  { name: "featured_image", maxCount: 5 },
  { name: "seoImage", maxCount: 1 },
]);

// Book List Routes for User
router.route("/create").post(uploadFields, createBookList);
router.route("/all").get(getAllBookList);
router.route("/update/:bookId").put(uploadFields, updateBookList);
router.route("/get/:bookId").get(getSingleBookList);

// Book List Route For User
router.route("/user/all").get(getPublicationBookListForUser);
router.route("/user/:bookSlug").get(getSingleBookForUserBasedOnSlug);

module.exports = router;
