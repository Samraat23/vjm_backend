const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../utils/errorHandler");

// Import your models
const Ebook = require("../../models/Ebook");
const Spiritual = require("../../models/Spiritual");

// Get Cart Page Value Based on the Selected Language
exports.getCartItemsValueBasedOnSelectedLanguage = catchAsyncErrors(
    async (req, res, next) => {
        try {
            const selectedLanguage = req.query.selectedLanguage || "en"; // Default to English
            let { cartItemsIdArray } = req.body;

            if (!cartItemsIdArray || !Array.isArray(cartItemsIdArray)) {
                return next(new ErrorHandler("Invalid cart items array", 400));
            }

            let cartItemList = [];

            // Fetch details for each item
            for (const item of cartItemsIdArray) {
                const { itemId, type } = item;
                let itemDetails = null;

                if (type === "ebook") {
                    itemDetails = await Ebook.findById(itemId);
                } else if (type === "spiritual") {
                    itemDetails = await Spiritual.findById(itemId);
                } else {
                    continue;
                }

                if (!itemDetails) continue;
                cartItemList.push({
                    id: itemDetails._id,
                    title: itemDetails.title[selectedLanguage] || itemDetails.title["en"], 
                    description: itemDetails.description
                        ? itemDetails.description[selectedLanguage] || itemDetails.description["en"]
                        : "",
                    price: itemDetails.price,
                    type,
                    image: itemDetails.image,
                });
            }

            res.status(200).json({
                success: true,
                cartItemList,
                message: "All Cart Items are Fetched Successfully Based on the Selected Language",
            });
        } catch (error) {
            return next(new ErrorHandler("Error fetching cart items", 500));
        }
    }
);
