const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const { createYoutubeShortsList, getYoutubeShorts, getAllYoutubeShortsListForUser, updateYoutubeShorts, getSingleYoutubeShorts } = require("../../controllers/wisdom/youtubeShorts");
const router = express.Router();

//Youtube Shorts Route 
router.route("/create").post(
    uploadAWS.fields([
        { name: "thumbnail_image", maxCount: 1 },
    ]),
    createYoutubeShortsList)

router.route("/all").get(getYoutubeShorts);
router.route("/update/:youtubeShortsId").put(
    uploadAWS.fields([
        { name: "thumbnail_image", maxCount: 5 },
    ]), updateYoutubeShorts
)

router.route("/get/:youtubeShortsId").get(getSingleYoutubeShorts)



// Route for User
router.route("/user/all").get(getAllYoutubeShortsListForUser);


module.exports = router;