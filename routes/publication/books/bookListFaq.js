const express = require("express");
const router = express.Router();
const {
  createBookListFaq,
  getAllBookListFaq,
  updateBookListFaq,
  getSingleBookListFaq,
  getBookListFAQForUser,
} = require("../../../controllers/publication/books/bookListFaq");
const uploadAWS = require("../../../middlewares/s3Config");

// Book List FAQ
router.route("/create").post(uploadAWS.fields([]), createBookListFaq);
router.route("/all").get(getAllBookListFaq);
router.route("/update/:id").put(uploadAWS.fields([]), updateBookListFaq);
router.route("/single/:id").get(getSingleBookListFaq);
router.route("/user/all").get(getBookListFAQForUser);

module.exports = router;
