const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const Wallpaper = require("../models/wallpaperModel");
const fs = require("fs");
const path = require("path");
const ErrorHandler = require("../utils/errorHandler");

//Create Wallpaper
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

//Update Wallpaper
exports.updateWallpaper = catchAsyncErrors(async (req, res, next) => {
    const { id } = req.params; 
    const { payment_type, category } = req.body;

    const wallpaper = await Wallpaper.findById(id);
    if (!wallpaper) {
        return next(new ErrorHandler("Wallpaper not Found", 400));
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

//Delete Wallpaer
exports.deleteWallpaper = catchAsyncErrors(async (req, res, next) => {
    const { id } = req.params;

    // Find the wallpaper by ID
    const wallpaper = await Wallpaper.findById(id);
    if (!wallpaper) {
        return next(new ErrorHandler("Wallpaper not Found", 400));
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

// Get all Wallpaper
exports.getAllWallpapers = catchAsyncErrors(async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    // Destructure query parameters for filtering and pagination
    const { category, payment_type, page = 1, limit = 10 } = req.query;

    console.log("The url value is:",url);
    const filter = {};

    // Apply filters if they are provided
    if (category) {
        filter.category = category; // Filter by category ID
    }
    if (payment_type) {
        filter.payment_type = payment_type; // Filter by payment type (free/paid)
    }

    // Fetch wallpapers with optional filters, pagination, and population of the category
    const wallpapers = await Wallpaper.find(filter)
        .populate("category", "name") // Populate the 'category' field and include only 'name'
        .skip((page - 1) * limit) // Pagination: skip documents for previous pages
        .limit(parseInt(limit)) // Limit the number of documents per page
        .sort({ createdAt: -1 }); // Optional: Sort by creation date (newest first)



        console.log("The Wallpaper value is:", wallpapers)

        for(let wallpaper of wallpapers){
            wallpaper.thumbnail_image = `${url}/public${wallpaper?.thumbnail_image}`
        }

        console.log("The Wallpaper after value is:", wallpapers)

    // Count total wallpapers for pagination
    const totalCount = await Wallpaper.countDocuments(filter);

    res.status(200).json({
        success: true,
        totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        wallpapers,
    });
});

// Get Single Wallpaper
exports.getSingleWallpaper = catchAsyncErrors(async (req, res, next) => {
    const { id } = req.params;

    // Fetch the wallpaper by ID and populate the category field
    const wallpaper = await Wallpaper.findById(id).populate("category", "name");

    if (!wallpaper) {
        return next(new ErrorHandler("Wallpaper not Found", 400));
    }

    res.status(200).json({
        success: true,
        wallpaper,
    });
});