const multer = require("multer");
const path = require("path");

const MIME_TYPE_IMAGE = {
  "image/png": "png",
  "image/jpeg": "jpeg",
  "image/jpg": "jpg",
  "image/webp": "webp",
};

const MIME_TYPE_AUDIO = {
  "audio/wav": "wav",
  "audio/wave": "wave",
  "audio/mpeg": "mp3",
};

const MIME_TYPE_VIDEO = {
  "video/mp4": "mp4",
  "video/x-msvideo": "avi",
  "video/3gpp": "3gp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const destinationPath1 = path.join(__dirname, "..", "public", "documents");
    const destinationPath2 = path.join(__dirname, "..", "public", "images");
    const destinationPath3 = path.join(__dirname, "..", "public", "videos");
    const destinationPath4 = path.join(__dirname, "..", "public", "audios");

    let finalDestinationPath = path.join(__dirname, "..", "public", "others");

    if (
      file.fieldname === "docUrl" ||
      file.fieldname.toLowerCase().includes("document")
    ) {
      finalDestinationPath = destinationPath1;
    } else if (file.fieldname.toLowerCase().includes("image")) {
      finalDestinationPath = destinationPath2;
    } else if (file.fieldname.toLowerCase().includes("video")) {
      finalDestinationPath = destinationPath3;
    } else if (file.fieldname.toLowerCase().includes("audio")) {
      finalDestinationPath = destinationPath4;
    } else {
      finalDestinationPath = path.join(__dirname, "..", "public", "others");
    }

    cb(null, finalDestinationPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname +
        "-" +
        uniqueSuffix +
        "." +
        file.originalname.split(".").pop()
    );
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    console.log("The file value is:", file);
    let mimeTypeMap = null;
    console.log("Test1");
    if (file.fieldname.toLowerCase().includes("image")) {
      mimeTypeMap = MIME_TYPE_IMAGE;
      console.log("Test2");
    } else if (file.fieldname.toLowerCase().includes("video")) {
      mimeTypeMap = MIME_TYPE_VIDEO;
    } else if (file.fieldname.toLowerCase().includes("audio")) {
      mimeTypeMap = MIME_TYPE_AUDIO;
    }

    console.log("Test3");
    const isValid = mimeTypeMap == null || !!mimeTypeMap[file.mimetype];

    console.log("Test4", isValid);
    let error = isValid
      ? null
      : new Error(`Invalid mime type for field '${file.fieldname}'!!`);
    console.log("Test5", error);
    cb(error, isValid);
  },
});

module.exports = upload;
