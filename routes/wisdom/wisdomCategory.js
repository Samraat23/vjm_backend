const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const { createWisdomCategory, getWisdomCategory, updateWisdomCategory, getSingleWisdomCategory, getWisdomCategoryForUser } = require("../../controllers/wisdom/wisdomCategory");
const { getSingleWisdomCategoryTypeData } = require("../../controllers/wisdom/wisdomList");
const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "logo_image", maxCount: 1 },
    { name: "banner_image", maxCount: 1 },
    { name: "thumbnail_image", maxCount: 1 },
    { name: "seo_image", maxCount: 1 },
    { name: "mob_banner_image", maxCount: 1 },
])

// Wisdom Category Route's
router.route("/create").post(uploadFields,
    createWisdomCategory
);
router.route("/all").get(getWisdomCategory);
router.route("/update/:categoryId").put(uploadFields,
    updateWisdomCategory
);
router.route("/get/:categoryId").get(getSingleWisdomCategory);
router.route("/count/:categoryId").get(getSingleWisdomCategoryTypeData);

//Route for User
router.route("/user/all").get(getWisdomCategoryForUser);

module.exports = router;