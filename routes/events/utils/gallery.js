const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createGallery, getGalleryList, updateGallery, getSingleGallery, getUserGallery } = require("../../../controllers/events/utils/gallery");


const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "galleryImage", maxCount: 5 }
]);


// Gallery Event List routes
router.route("/create").post(uploadFields, createGallery);
router.route("/all").get(getGalleryList);
router.route("/update/:galleryId").put(uploadFields, updateGallery);
router.route("/get/:galleryId").get(getSingleGallery);
router.route("/user/get/:eventId").get(getUserGallery)

module.exports = router;