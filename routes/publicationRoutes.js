const express = require("express");
const upload = require("../middlewares/multerConfig");
const { createPublicationCategory, getPublicationCategory, getSinglePublicationCategory, updatePublicationCategory } = require("../controllers/publication/books/publicationCategory");
const { createOrUpdateAuthor, getAuthor } = require("../controllers/publication/books/authoreController");
const router = express.Router();



router.route("/category/create").post(
upload.fields([
    { name: "logo_image", maxCount: 5 },
    { name: "banner_image", maxCount: 5 },
    { name: "thumbnail_image", maxCount: 5 },
]),
createPublicationCategory
);
router.route("/category/all").get(getPublicationCategory);
router.route("/category/update/:categoryId").put(
upload.fields([
    { name: "logo_image", maxCount: 5 },
    { name: "banner_image", maxCount: 5 },
    { name: "thumbnail_image", maxCount: 5 },
]),
updatePublicationCategory
);
router.route("/category/get/:categoryId").get(getSinglePublicationCategory);

// Author Route
router.route("/author/createorupdateauthor").post(upload.fields([
    { name: "banner_image", maxCount:5}]),
createOrUpdateAuthor)

router.route("/author/getauthor").get(getAuthor);



module.exports = router;