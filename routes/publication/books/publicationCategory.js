const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const {
  createPublicationCategory,
  getPublicationCategory,
  updatePublicationCategory,
  getSinglePublicationCategory,
  getPublicationCategoryForUser,
} = require("../../../controllers/publication/books/publicationCategory");
const router = express.Router();

const uploadFields = uploadAWS.fields([
  { name: "logo_image", maxCount: 5 },
  { name: "banner_image", maxCount: 5 },
  { name: "thumbnail_image", maxCount: 5 },
  { name: "seoImage", maxCount: 1 },
  { name: "mob_banner_image", maxCount: 1 },
]);

//Publication Category Route for Admin
router.route("/create").post(uploadFields, createPublicationCategory);
router.route("/all").get(getPublicationCategory);
router
  .route("/update/:categoryId")
  .put(uploadFields, updatePublicationCategory);
router.route("/get/:categoryId").get(getSinglePublicationCategory);

//Publication Category Route For User
router.route("/user/category").get(getPublicationCategoryForUser);

module.exports = router;
