const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const AuthoreName = require("../../../models/publication/books/authorModel");
const { cleanPathURL } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createOrUpdateAuthor = catchAsyncErrors(async (req, res, next) => {
    console.log("run data");

    let { name, slug, banner_image, description } = req.body; // Extract banner_image properly

    console.log("Step 1", req.body);

    // Ensure banner_image exists before using cleanPathURL
    const cleanedImages = banner_image ? { banner_image: cleanPathURL(banner_image) } : {};

    const author = await AuthoreName.findOneAndUpdate(
        { slug }, // Find by slug (assuming slug is unique)
        { 
            $set: {
                name,
                slug,
                description,
                ...cleanedImages // Use spread operator to avoid nested object issues
            }
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
        success: true,
        message: "Author Name Updated Successfully",
        data: author,
    });
});


exports.getAuthor = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;

    const author = await AuthoreName.findOne({});

    if(!author) {
        return next(
            new ErrorHandler(" NO Author is Found", 404)
        );
    }

    if (author.banner_image) {
        author.banner_image = `${url}public${author.banner_image}`;
    }

    res.status(200).json({
        success:true,
        message: "Author Data is Fetched Successfully",
        authorData: author,
    })
});