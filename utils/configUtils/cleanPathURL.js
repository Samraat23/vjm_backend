 // Function to clean image paths
const cleanPathURL = (imagePath) => {
    if (!imagePath || imagePath.trim() == "") return "";
    return imagePath.includes("public") ? imagePath.split("public")[1] : imagePath;
};


module.exports = { cleanPathURL }