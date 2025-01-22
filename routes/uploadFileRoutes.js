const express = require("express");
const router = express.Router();

const { uploadFiles } = require("../controllers/uploadFilesController");
const upload = require("../middlewares/multerConfig");

router.route("/files").post(
  upload.fields([
    { name: "audiofile", maxCount: 5 },
    { name: "imagefile", maxCount: 5 },
    { name: "file", maxCount: 10 },
    {name: "quill_image", maxCount: 10}
  ]),
  uploadFiles
);

module.exports = router;
