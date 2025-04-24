const dotenv = require("dotenv");
dotenv.config({ path: "config/config.env" });

// Function to clean local file paths
const cleanLocalPath = (filePath) => {
    if (!filePath || filePath.trim() === "") return "";
    return filePath.includes("public/") ? filePath.split("public/")[1] : filePath;
};

// Function to clean S3 file URLs
const cleanS3Path = (fileURL) => {
    if ( typeof fileURL !== "string" || fileURL.trim() === "") return "";

    const bucketName = process.env.S3_BUCKET_NAME;
    const region = process.env.AWS_REGION;
    const s3BaseUrl = `https://${bucketName}.s3.${region}.amazonaws.com/`;

    return fileURL.startsWith(s3BaseUrl) ? fileURL.replace(s3BaseUrl, "") : fileURL;
};

module.exports = { cleanLocalPath, cleanS3Path };
