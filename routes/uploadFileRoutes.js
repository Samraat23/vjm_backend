const express = require("express");
const router = express.Router();

const {
  uploadFiles,
  uploadAWSFiles,
} = require("@controllers/uploadFilesController");
const upload = require("@middlewares/multerConfig");
const uploadAWS = require("@middlewares/s3Config");

router.route("/files").post(
  upload.fields([
    { name: "audiofile", maxCount: 5 },
    { name: "imagefile", maxCount: 5 },
    { name: "file", maxCount: 10 },
    { name: "quill_image", maxCount: 10 },
  ]),
  uploadFiles
);

router.route("/files-aws").post(
  uploadAWS.fields([
    { name: "audiofile", maxCount: 5 },
    { name: "imagefile", maxCount: 5 },
    { name: "file", maxCount: 10 },
    { name: "quill_image", maxCount: 10 },
  ]),
  uploadAWSFiles
);

module.exports = router;
