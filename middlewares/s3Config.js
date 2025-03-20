const multer = require("multer");
const multerS3 = require("multer-s3");
const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: "config/config.env" });
const { S3Client } = require("@aws-sdk/client-s3");

// Initialize S3 Client
const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
    requestHandler: {
        timeout: 300000, // 5 minutes timeout
    }
});

// MIME Types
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

const MIME_TYPE_DOCUMENT = {
    "application/pdf": "pdf",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "text/plain": "txt",
};

// Function to determine the correct folder (public or private)
const getBaseFolder = (fieldname) => {
    return fieldname.toLowerCase().includes("private") ? "private" : "public";
};

// Function to determine the subfolder based on MIME type
const getSubFolder = (mimetype) => {
    if (MIME_TYPE_IMAGE[mimetype]) {
        return `images/`;
    } else if (MIME_TYPE_AUDIO[mimetype]) {
        return `audios/`;
    } else if (MIME_TYPE_VIDEO[mimetype]) {
        return `videos/`;
    } else if (MIME_TYPE_DOCUMENT[mimetype]) {
        return `documents/`;
    } else {
        return `others/`;
    }
};

// Multer S3 Storage Configuration
const uploadAWS = multer({
    storage: multerS3({
        s3: s3,
        bucket: process.env.S3_BUCKET_NAME,
        contentType: multerS3.AUTO_CONTENT_TYPE,
        key: (req, file, cb) => {
            try {
                const baseFolder = getBaseFolder(file.fieldname);
                const subFolder = getSubFolder(file.mimetype);
                const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
                const fileExtension = path.extname(file.originalname);
                const filename = `${baseFolder}/${subFolder}${file.fieldname}-${uniqueSuffix}${fileExtension}`;

                // console.log(`Uploading to: ${filename}`);
                cb(null, filename);
            } catch (err) {
                console.error("Error generating S3 filename:", err);
                cb(err);
            }
        },
    }),
    fileFilter: (req, file, cb) => {
        try {
            let mimeTypeMap = null;
            if (MIME_TYPE_IMAGE[file.mimetype]) {
                mimeTypeMap = MIME_TYPE_IMAGE;
            } else if (MIME_TYPE_AUDIO[file.mimetype]) {
                mimeTypeMap = MIME_TYPE_AUDIO;
            } else if (MIME_TYPE_VIDEO[file.mimetype]) {
                mimeTypeMap = MIME_TYPE_VIDEO;
            } else if (MIME_TYPE_DOCUMENT[file.mimetype]) {
                mimeTypeMap = MIME_TYPE_DOCUMENT;
            }

            const isValid = mimeTypeMap == null || !!mimeTypeMap[file.mimetype];
            let error = isValid
                ? null
                : new Error(`Invalid mime type for field '${file.fieldname}'!!`);

            if (error) console.error("File filter error:", error.message);
            cb(error, isValid);
        } catch (err) {
            console.error("Error in fileFilter:", err);
            cb(err, false);
        }
    },
});

module.exports = uploadAWS;
