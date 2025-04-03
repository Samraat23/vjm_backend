const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createGallery, getGalleryList, updateGallery, getSingleGallery } = require("../../../controllers/events/utils/gallery");


const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "galleryImage", maxCount: 5 }
]);


// Common Sub Event List routes
router.route("/create").post(uploadFields, createGallery);
router.route("/all").get(getGalleryList);
router.route("/update/:eventId").put(uploadFields, updateGallery);
router.route("/get/:eventId").get(getSingleGallery);

module.exports = router;