const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const dotenv = require("dotenv");
dotenv.config({ path: "config/config.env" });

// Initialize S3 Client
const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});

// Function to get full S3 object URL (public or signed)
const getFullS3Url = async (filePath) => {
    if (!filePath || typeof filePath !== "string") {
        return null; // Return null for invalid file paths
    }

    const bucketName = process.env.S3_BUCKET_NAME;
    const region = process.env.AWS_REGION;
    const baseUrl = `https://${bucketName}.s3.${region}.amazonaws.com/`;

    if (filePath.startsWith("public/")) {
        return `${baseUrl}${filePath}`; // Return public file full URL
    } else if (filePath.startsWith("private/")) {
        return await getSignedS3Url(filePath); // Generate signed URL for private files
    }
    return null; // Handle invalid cases
};

// Function to generate signed URL for private S3 objects
const getSignedS3Url = async (filePath) => {
    const bucketName = process.env.S3_BUCKET_NAME;
    const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: filePath,
    });

    return await getSignedUrl(s3, command, { expiresIn: 3600 }); // Valid for 1 hour
};

module.exports = { getFullS3Url, getSignedS3Url };
