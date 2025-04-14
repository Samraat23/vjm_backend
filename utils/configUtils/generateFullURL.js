const { getFullS3Url } = require("../generateS3FullURL");

// Function to generate image paths
const generateImageUrl = (imagePath) => {
  const url = process.env.SERVER_URL;
  if (!imagePath || imagePath.trim() == "") return "";
  return imagePath ? `${url}public${imagePath}` : null;
};

// Add a recursive function to update all image paths
const replaceImagePathsWithFullUrl = async (obj) => {
  if (Array.isArray(obj)) {
    return Promise.all(obj.map(replaceImagePathsWithFullUrl));
  }

  if (typeof obj === "object" && obj !== null) {
    const updatedObj = {};
    for (const [key, value] of Object.entries(obj)) {
      if (
        typeof value === "string" &&
        value.startsWith("public/") &&
        (key.toLowerCase().includes("image") ||
          value.match(/\.(jpg|jpeg|png|gif|webp)$/i))
      ) {
        updatedObj[key] = await getFullS3Url(value);
      } else if (typeof value === "object") {
        updatedObj[key] = await replaceImagePathsWithFullUrl(value);
      } else {
        updatedObj[key] = value;
      }
    }
    return updatedObj;
  }

  return obj;
};

module.exports = { generateImageUrl, replaceImagePathsWithFullUrl };
