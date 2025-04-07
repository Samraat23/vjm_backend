const express = require("express");
const { createGallery, getGalleryList, updateGallery, getSingleGallery, getUserGallery } = require("../../../../controllers/events/monthly/utils/gallery");
const uploadAWS = require("../../../../middlewares/s3Config");


const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "galleryImage", maxCount: 5 }
]);


// Gallery Event List routes
router.route("/create").post(uploadFields, createGallery);
router.route("/all").get(getGalleryList);
router.route("/update/:galleryId").put(uploadFields, updateGallery);
router.route("/get/:galleryId").get(getSingleGallery);
router.route("/user/get/:slug").get(getUserGallery)

module.exports = router;