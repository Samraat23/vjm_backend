const express = require("express");
const {
  createWisdomCategory,
  getWisdomCategory,
  updateWisdomCategory,
  getSingleWisdomCategory,
  createWisdomList,
} = require("../controllers/wisdomController");
const upload = require("../middlewares/multerConfig");
const router = express.Router();

router.route("/category/create").post(
  upload.fields([
    { name: "logo_image", maxCount: 5 },
    { name: "banner_image", maxCount: 5 },
    { name: "thumbnail_image", maxCount: 5 },
  ]),
  createWisdomCategory
);
router.route("/category/all").get(getWisdomCategory);
router.route("/category/update/:categoryId").put(
  upload.fields([
    { name: "logo_image", maxCount: 5 },
    { name: "banner_image", maxCount: 5 },
    { name: "thumbnail_image", maxCount: 5 },
  ]),
  updateWisdomCategory
);
router.route("/category/get/:categoryId").get(getSingleWisdomCategory);

// Wisdom List Routes
router.route("/list/create").post(
  upload.fields([
    { name: "logo_image", maxCount: 5 },
    { name: "banner_image", maxCount: 5 },
    { name: "thumbnail_image", maxCount: 5 },
  ]),
  createWisdomList
);

module.exports = router;
