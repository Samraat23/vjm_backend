const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const { createWisdomList, getWisdomList, updateWisdomList, getSingleWisdomList, getAllWisdomPodcastAlbumList, getSingleWisdomListBasedOnSlug } = require("../../controllers/wisdom/wisdomList");
const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "logo_image", maxCount: 1 },
    { name: "banner_image", maxCount: 1 },
    { name: "thumbnail_image", maxCount: 1 },
    { name: "seo_image", maxCount: 1 },
    { name: "mob_banner_image", maxCount: 1 },
])

//Wisdom List Routes
router.route("/create").post(uploadFields,
    createWisdomList
);
router.route("/all").get(getWisdomList);
router.route("/update/:listId").put(uploadFields,
    updateWisdomList
);
router.route("/get/:listId").get(getSingleWisdomList);

// Wisom List Routes for the User End
router.route("/user/all").get(getAllWisdomPodcastAlbumList);
router.route("/user/:wisdomListSlug").get(getSingleWisdomListBasedOnSlug);

module.exports = router;