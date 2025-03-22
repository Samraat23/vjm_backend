// const express = require("express");
// const upload = require("../middlewares/multerConfig");
// const { createPublicationCategory, getPublicationCategory, getSinglePublicationCategory, updatePublicationCategory, getPublicationCategoryForUser } = require("../controllers/publication/books/publicationCategory");
// const { getAuthor, createAuthorList, updateAuthor, getSingleAuthor } = require("../controllers/publication/books/author");
// const { createOrUpdatePublicationEbookConfig, getPublicationEbookConfig, getPublicationEbookConfigForUser } = require("../controllers/configPages/publication/ebook");
// const { createPublisher, updatePublisher, deletePublisher, getSinglePublisher, getPublishers } = require("../controllers/publication/books/publisher");
// const { createBookList, getAllBookList, updateBookList, getSingleBookList, getPublicationBookListForUser, getSingleBookForUserBasedOnSlug } = require("../controllers/publication/books/bookList");
// const { createOrUpdatePublicationSpiritualConfig, getPublicationSpiritualConfig, getPublicationSpiritualConfigForUser } = require("../controllers/configPages/publication/spiritual");
// const { createOrUpdatePublicationJeevanSanchetnaConfig, getPublicationJeevanSanchetnaConfig, getPublicationJeevanSanchetnaConfigForUser } = require("../controllers/configPages/publication/jeevanSanchetna");
// const { createBookListFaq, getAllBookListFaq, updateBookListFaq, getSingleBookListFaq, getBookListFAQForUser } = require("../controllers/publication/books/bookListFaq");
// const { createOrUpdatePublicationNewsLetterConfig, getPublicationNewsLetterConfig, getPublicationNewsLetterConfigForUser } = require("../controllers/configPages/publication/newsLetter");
// const { createOrUpdatePublicationPageConfig, getPublicationPageConfig, getPublicationPageConfigForUser } = require("../controllers/configPages/publication/publication");
// const { getSingleJeevanSanchetnaForUser, getSingleJeevanSanchetna, updateJeevanSanchetnaList, getAllJeevanSanchetnaList, createJeevanSanchetnaList } = require("../controllers/publication/jeevansanchetna/jeevanSanchetna");
// const { createEnewsList, getAllEnewsList, updateEnewsList, getSingleEnewsList, getAllEnewsListForUser } = require("../controllers/publication/enews/enewsList");
// const router = express.Router();

// router.route("/category/create").post(
//     upload.fields([
//         { name: "logo_image", maxCount: 5 },
//         { name: "banner_image", maxCount: 5 },
//         { name: "thumbnail_image", maxCount: 5 },
//     ]),
//     createPublicationCategory
// );

// router.route("/category/all").get(getPublicationCategory);
// router.route("/category/update/:categoryId").put(
//     upload.fields([
//         { name: "logo_image", maxCount: 5 },
//         { name: "banner_image", maxCount: 5 },
//         { name: "thumbnail_image", maxCount: 5 },
//     ]),
//     updatePublicationCategory
// );
// router.route("/category/get/:categoryId").get(getSinglePublicationCategory);


// // Author Route
// router.route("/author/create").post(
//     upload.fields([
//         { name: "banner_image", maxCount: 5 },
//         { name: "thumbnail_image", maxCount: 5 },
//         { name: "author_image", maxCount: 5 },
//     ]),
//     createAuthorList)

// router.route("/author/all").get(getAuthor);

// router.route("/author/update/:authorId").put(
//     upload.fields([
//         { name: "banner_image", maxCount: 5 },
//         { name: "thumbnail_image", maxCount: 5 },
//         { name: "author_image", maxCount: 5 },
//     ]), updateAuthor
// )

// router.route("/author/get/:authorId").get(getSingleAuthor)


// //  --------------------------------------- Config --------------------------------------------------------

// // Main Config
// router.route("/config/createorupdatepublicationpageconfig").post(
//     upload.fields([
//         { name: "desk_banner_image", maxCount: 5 },
//         { name: "mob_banner_image", maxCount: 5 },
//         { name: "app_banner_image", maxCount: 5 },
//         { name: "maharaj_ji_image", maxCount: 5 },
//         { name: "advertisement_image", maxCount: 5 },
//     ]),
//     createOrUpdatePublicationPageConfig
// );
// router.route("/config/getpublicationpageconfig").get(getPublicationPageConfig);
// router.route("/config/getpublicationpageconfigforuser").get(getPublicationPageConfigForUser);



// // E-Book
// router.route("/ebook/createorupdatepublictionebook").post(
//     upload.fields([
//         { name: "desk_banner_image", maxCount: 5 },
//         { name: "mob_banner_image", maxCount: 5 },
//         { name: "thumbnail_image", maxCount: 5 },
//         { name: "advertisement_image", maxCount: 5 },
//         { name: "app_thumbnail_image", maxCount: 5 },
//         { name: "app_banner_image", maxCount: 5 },
//     ]),
//     createOrUpdatePublicationEbookConfig
// );
// router.route("/ebook/getpublictionebookconfig").get(getPublicationEbookConfig);
// router.route("/ebook/getpublictionebookconfigforuser").get(getPublicationEbookConfigForUser);


// // Spiritual-Book
// router.route("/spiritual/createorupdatepublictionspiritual").post(
//     upload.fields([
//         { name: "desk_banner_image", maxCount: 5 },
//         { name: "mob_banner_image", maxCount: 5 },
//         { name: "thumbnail_image", maxCount: 5 },
//         { name: "advertisement_image", maxCount: 5 },
//         { name: "app_thumbnail_image", maxCount: 5 },
//         { name: "app_banner_image", maxCount: 5 },
//     ]),
//     createOrUpdatePublicationSpiritualConfig
// );
// router.route("/spiritual/getpublictionspiritualconfig").get(getPublicationSpiritualConfig);
// router.route("/spiritual/getpublictionspiritualconfigforuser").get(getPublicationSpiritualConfigForUser);


// // JeevanSanchetna-Book
// router.route("/jeevansanchetna/createorupdatepublictionjeevansanchetna").post(
//     upload.fields([
//         { name: "desk_banner_image", maxCount: 5 },
//         { name: "mob_banner_image", maxCount: 5 },
//         { name: "thumbnail_image", maxCount: 5 },
//         { name: "advertisement_image", maxCount: 5 },
//         { name: "app_thumbnail_image", maxCount: 5 },
//         { name: "app_banner_image", maxCount: 5 },
//     ]),
//     createOrUpdatePublicationJeevanSanchetnaConfig
// );
// router.route("/jeevansanchetna/getpublictionjeevansanchetnaconfig").get(getPublicationJeevanSanchetnaConfig);
// router.route("/jeevansanchetna/getpublictionjeevansanchetnaconfigforuser").get(getPublicationJeevanSanchetnaConfigForUser);


// // News Latter 
// router.route("/newslatter/createorupdatepublictionnewslatter").post(
//     upload.fields([
//         { name: "desk_banner_image", maxCount: 5 },
//         { name: "mob_banner_image", maxCount: 5 },
//         { name: "thumbnail_image", maxCount: 5 },
//         { name: "advertisement_image", maxCount: 5 },
//         { name: "app_thumbnail_image", maxCount: 5 },
//         { name: "app_banner_image", maxCount: 5 },
//     ]),
//     createOrUpdatePublicationNewsLetterConfig
// );
// router.route("/newslatter/getpublictionnewslatterconfig").get(getPublicationNewsLetterConfig);
// router.route("/newslatter/getpublictionnewslatterconfigforuser").get(getPublicationNewsLetterConfigForUser);


// // Publisher
// router.route("/publisher/new").post(upload.fields([]), createPublisher);
// router.route("/publisher/update/:id").put(upload.fields([]), updatePublisher);
// router.route("/publisher/delete/:id").delete(deletePublisher);
// router.route("/publisher/single/:id").get(getSinglePublisher);
// router.route("/publisher/all").get(getPublishers);


// // Book List Routes
// router.route("/book/create").post(upload.fields([{ name: "desk_banner_image", maxCount: 5 }, { name: "mob_banner_image", maxCount: 5 }, { name: "thumbnail_image", maxCount: 5 }, { name: "featured_image", maxCount: 5 }]), createBookList);
// router.route("/book/all").get(getAllBookList);
// router.route("/book/update/:bookId").put(
//     upload.fields([{ name: "desk_banner_image", maxCount: 5 }, { name: "mob_banner_image", maxCount: 5 }, { name: "thumbnail_image", maxCount: 5 }, { name: "featured_image", maxCount: 5 }]),
//     updateBookList
// );
// router
//     .route("/book/get/:bookId")
//     .get(getSingleBookList);


// // Book List FAQ
// router.route("/booklistfaq/createbooklistfaq").post(upload.fields([]), createBookListFaq);
// router.route("/booklistfaq/getallbooklistfaq").get(getAllBookListFaq);
// router.route("/booklistfaq/updatebooklistfaq/:id").put(upload.fields([]), updateBookListFaq);
// router.route("/booklistfaq/getsinglebooklistfaq/:id").get(getSingleBookListFaq)
// router.route("/booklistfaq/getbooklistfaqforuser").get(getBookListFAQForUser)


// // Enews List Routes
// router.route("/enews/create").post(upload.fields([ 
//     { name: "thumbnail_image", maxCount: 5 },
//     { name: "download_file", maxCount: 5 },
// ]), createEnewsList);
// router.route("/enews/all").get(getAllEnewsList);
// router.route("/enews/update/:enewsId").put(
//     upload.fields([
//         { name: "thumbnail_image", maxCount: 5 },
//         { name: "download_file", maxCount: 5 },
//     ]),
//     updateEnewsList
// );
// router
//     .route("/enews/get/:enewsId")
//     .get(getSingleEnewsList);
// router.route("/enews/getallenewslistforuser").get(getAllEnewsListForUser)



// // Book Route for the User
// router.route("/book/user/all").get(getPublicationBookListForUser);
// router.route("/book/user/:bookSlug").get(getSingleBookForUserBasedOnSlug);
// router.route("/user/category").get(getPublicationCategoryForUser);


// // Jeevan Sanchetna List Routes
// router.route("/jeevan/create").post(upload.fields([ 
//     { name: "thumbnail_image", maxCount: 5 },
// ]), createJeevanSanchetnaList);
// router.route("/jeevan/all").get(getAllJeevanSanchetnaList);
// router.route("/jeevan/update/:jeevanId").put(
//     upload.fields([
//         { name: "thumbnail_image", maxCount: 5 },
//     ]),
//     updateJeevanSanchetnaList
// );
// router
//     .route("/jeevan/get/:jeevanId")
//     .get(getSingleJeevanSanchetna);
// router.route("/jeevan/user/get").get(getSingleJeevanSanchetnaForUser);

// module.exports = router;