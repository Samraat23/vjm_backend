const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const Wallpaper = require("../models/wallpaperModel");

exports.createWellpaper = catchAsyncErrors(async (req, res, next) => {
    const {
        payment_type,
        category
    } = req.body

    let thumbnailImageURL;
    const filesArray = [];

    if (req.files && req.files.thumbnail_image){
        const { thumbnail_image } = req.files;
        thumbnailImageURL= `/images/${thumbnail_image[0].filename}`
    }
    if (req.files && req.files.files){
        req.files.files.forEach((file) => {
            // Extract file extension to determine fileType
            const fileType = file.originalname.split(".").pop();

            // Push file details to filesArray
            filesArray.push({
                fileType: fileType,
                path: `/images/${file.filename}`,
            });
        });
    }

    const wellpaper = await Wallpaper.create({
        thumbnail_image:thumbnailImageURL,
        payment_type,
        category,
        files:filesArray
    })

    res.status(201).json({
        success:true,
        message: "Wallpaper is Created Successfully",
        wellpaper
    })
})


//Update API
exports.updateWallpaper = catchAsyncErrors(async (req, res, next) => {
    const { id } = req.params; 
    const { payment_type, category } = req.body;

    const wallpaper = await Wallpaper.findById(id);
    if (!wallpaper) {
        return res.status(404).json({
            success: false,
            message: "Wallpaper not found",
        });
    }

    if (req.files && req.files.thumbnail_image) {
        const { thumbnail_image } = req.files;
        wallpaper.thumbnail_image = `/images/${thumbnail_image[0].filename}`;
    }

    if (req.files && req.files.files) {
        req.files.files.forEach((file) => {
            const fileType = file.originalname.split(".").pop();
            wallpaper.files.push({
                fileType: fileType,
                path: `/images/${file.filename}`,
            });
        });
    }

    if (payment_type) wallpaper.payment_type = payment_type;
    if (category) wallpaper.category = category;

    await wallpaper.save();

    res.status(200).json({
        success: true,
        message: "Wallpaper updated successfully",
        wallpaper,
    });
});


exports.deleteWallpaper = catchAsyncErrors(async (req, res, next) => {
    const { id } = req.params;

    // Find the wallpaper by ID
    const wallpaper = await Wallpaper.findById(id);
    if (!wallpaper) {
        return res.status(404).json({
            success: false,
            message: "Wallpaper not found",
        });
    }

    // Helper function to delete files
    const deleteFile = (filePath) => {
        const fullPath = path.join(__dirname, "..", "public", filePath);
        fs.unlink(fullPath, (err) => {
            if (err) {
                console.error(`Failed to delete file: ${filePath}`, err);
            }
        });
    };

    // Delete thumbnail image if exists
    if (wallpaper.thumbnail_image) {
        deleteFile(wallpaper.thumbnail_image);
    }

    // Delete associated files if they exist
    if (wallpaper.files && wallpaper.files.length > 0) {
        wallpaper.files.forEach((file) => {
            if (file.path) {
                deleteFile(file.path);
            }
        });
    }

    // Delete the wallpaper document from the database
    await Wallpaper.findByIdAndDelete(id);

    res.status(200).json({
        success: true,
        message: "Wallpaper deleted successfully",
    });
});