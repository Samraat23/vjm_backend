const express = require("express");
const upload = require("../middlewares/multerConfig");
const { createPublicationCategory, getPublicationCategory, getSinglePublicationCategory, updatePublicationCategory } = require("../controllers/publication/books/publicationCategory");
const { createOrUpdateAuthor, getAuthor } = require("../controllers/publication/books/authorController");
const { createOrUpdatePublicationEbookConfig, getPublicationEbookConfig, getPublicationEbookConfigForUser } = require("../controllers/configPages/publication/ebookConfigController");
const { createOrUpdatePublicationPageConfig, getPublicationPageConfig, getPublicationPageConfigForUser } = require("../controllers/configPages/publication/publicatonPage");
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


//  --------------------------------------- Config --------------------------------------------------------

// Main Config
router.route("/config/createorupdatepublicationpageconfig").post(
upload.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
]),
createOrUpdatePublicationPageConfig
);
router.route("/config/getpublicationpageconfig").get(getPublicationPageConfig);
router.route("/config/getpublicationpageconfigforuser").get(getPublicationPageConfigForUser);



// E-Book
router.route("/ebook/createorupdatepublictionebook").post(
upload.fields([
    { name: "desk_banner_image", maxCount: 5 },
    { name: "mob_banner_image", maxCount: 5 },
    { name: "app_banner_image", maxCount: 5 },
]),
createOrUpdatePublicationEbookConfig
);
router.route("/ebook/getpublictionebookconfig").get(getPublicationEbookConfig);
router.route("/ebook/getpublictionebookconfigforuser").get(getPublicationEbookConfigForUser);



module.exports = router;