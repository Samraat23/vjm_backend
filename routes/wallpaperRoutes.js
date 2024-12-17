const express = require("express");
const { createWellpaper } = require("../controllers/wallpaperController");
const upload = require("../middlewares/multerConfig");

const router = express.Router();

router.route("/wallpaper/create").post(upload.fields([
    {name: "thumbnail_image", maxCount: 1},
    {name: "files", maxCount: 5},
]), createWellpaper)


module.exports = router;