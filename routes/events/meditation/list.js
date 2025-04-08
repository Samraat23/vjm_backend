const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createMeditationEvent } = require("../../../controllers/events/meditation/list");

const router = express.Router();
const uploadFields = uploadAWS.fields([
    { name: "featheredImage", maxCount: 5},
    { name: "buttonIcon", maxCount: 5},
]);

router.route("/create").post(uploadFields, createMeditationEvent);
// router.route("/all").get(getGalleryList);
// router.route("/update/:galleryId").put(uploadFields, updateGallery);
// router.route("/get/:galleryId").get(getSingleGallery);
// router.route("/user/get/:slug").get(getUserGallery)




module.exports = router;