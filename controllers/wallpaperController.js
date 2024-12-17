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