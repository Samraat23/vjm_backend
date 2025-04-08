const express = require("express");
const uploadAWS = require("../../../../middlewares/s3Config");
const { createSubGallery, getSubGalleryList, getSingleSubGallery, updateSubGallery } = require("../../../../controllers/events/monthly/utils/subGallery");


const router = express.Router();

const uploadFields = uploadAWS.fields([]);


// Gallery Event List routes
router.route("/create").post(uploadFields, createSubGallery);
router.route("/all/:subEventId").get(getSubGalleryList);
router.route("/update/:galleryId").put(uploadFields, updateSubGallery);
router.route("/get/:galleryId").get(getSingleSubGallery);
// router.route("/user/get/:slug").get(getUserGallery)

module.exports = router;