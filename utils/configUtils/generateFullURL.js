// Function to generate image paths
const generateImageUrl = (imagePath) => {
    const url = process.env.SERVER_URL;
    if (!imagePath || imagePath.trim() == "") return "";
    return imagePath ? `${url}public${imagePath}` : null;
}

module.exports = { generateImageUrl }