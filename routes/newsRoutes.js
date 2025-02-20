const express = require("express");
const upload = require("../middlewares/multerConfig");
const { createfeaturedStoriesList, getAllFeaturedStoriesList, updateFeaturedStoriesList, getSingleFeaturedStories, getAllFeaturedStoriesListForUser } = require("../controllers/news/featuredStories");
const router = express.Router();


router.route("/news/featuredstories/create").post(upload.fields([ 
    { name: "thumbnail_image", maxCount: 5 },
]), createfeaturedStoriesList);
router.route("/news/featuredstories/all").get(getAllFeaturedStoriesList);
router.route("/news/featuredstories/update/:storyId").put(
    upload.fields([
        { name: "thumbnail_image", maxCount: 5 },
    ]),
    updateFeaturedStoriesList
);
router
    .route("/news/featuredstories/get/:storyId")
    .get(getSingleFeaturedStories);

router.route("/news/featuredstories/getforuser").get(getAllFeaturedStoriesListForUser);

module.exports = router;