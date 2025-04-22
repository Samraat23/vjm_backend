const express = require("express");
const {
  createWellpaper,
  updateWallpaper,
  deleteWallpaper,
  getAllWallpapers,
  getSingleWallpaper,
} = require("@controllers/wallpaperController");
const upload = require("@middlewares/multerConfig");

const router = express.Router();

// Create Wallpaer route
router.route("/wallpaper/create").post(
  upload.fields([
    { name: "thumbnail_image", maxCount: 1 },
    { name: "files", maxCount: 5 },
  ]),
  createWellpaper
);

// Update wallpaper route
router.route("/wallpaper/update/:id").put(
  upload.fields([
    { name: "thumbnail_image", maxCount: 1 }, // Update thumbnail image
    { name: "files", maxCount: 5 }, // Update multiple files
  ]),
  updateWallpaper
);

// Delete wallpaper route
router.route("/wallpaper/delete/:id").delete(deleteWallpaper);

// Get all wallpapers route
router.route("/wallpapers").get(getAllWallpapers);

// Get single wallpaper route
router.route("/wallpaper/:id").get(getSingleWallpaper);

module.exports = router;
