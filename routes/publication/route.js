const express = require("express");
const router = express.Router();

//books
const bookAuthorRoutes = require("@routes/publication/books/author");
const bookListRoutes = require("@routes/publication/books/bookList");
const bookListFaqRoutes = require("@routes/publication/books/bookListFaq");
const publicationCategoryRoutes = require("@routes/publication/books/publicationCategory");
const publisherRoutes = require("@routes/publication/books/publisher");

//enews
const bookEnewsRoute = require("@routes/publication/enews/enewsList");
//jeevanSanchetnaList
const sanchetnaListRoute = require("@routes/publication/jeevanSanchetnaList/jeevanSanchetna");

router.use("/book-author", bookAuthorRoutes);
router.use("/book-list", bookListRoutes);
router.use("/book-list-faq", bookListFaqRoutes);
router.use("/category", publicationCategoryRoutes);
router.use("/book-publisher", publisherRoutes);
router.use("/enews", bookEnewsRoute);
router.use("/sanchetna-list", sanchetnaListRoute);

module.exports = router;
