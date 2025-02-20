const express = require("express");
const upload = require("../middlewares/multerConfig");
const { createfeaturedStoriesList, getAllFeaturedStoriesList, updateFeaturedStoriesList, getSingleFeaturedStories, getAllFeaturedStoriesListForUser } = require("../controllers/news/featuredStories");
const { createOrUpdateFeaturedStoriesConfig, getFeaturedStoriesConfig, getFeaturedStoriesConfigForUser } = require("../controllers/configPages/news/featuredStories");
const router = express.Router();

// ----------------------------------------------------------config ----------------------------------

router.route("/news/featuredstories/config/createorupdate").post(
    upload.fields([
        { name: "desk_banner_image", maxCount: 5 },
        { name: "mob_banner_image", maxCount: 5 },
        { name: "advertisementImage", maxCount: 5 },
        { name: "app_thumbnail_image", maxCount: 5 },
        { name: "app_banner_image", maxCount: 5 },
    ]),
    createOrUpdateFeaturedStoriesConfig
);
router.route("/news/featuredstories/config/get").get(getFeaturedStoriesConfig);
router.route("/news/featuredstories/config/getforuser").get(getFeaturedStoriesConfigForUser);



// featuredstories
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