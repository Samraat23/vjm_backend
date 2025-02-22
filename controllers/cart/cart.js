const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const BookList = require("../../models/publication/books/bookList");
const ErrorHandler = require("../../utils/errorHandler");

// Get Cart Page Value Based on the Selected Language
exports.getTranslatedCartItemsBasedOnSelectedLang = catchAsyncErrors(
    async (req, res, next) => {
        const selectedLanguage = req.query.selectedLanguage || "en"; // Default to English
        const type = req.query.type || "web";
        let { cartItems } = req.body;

        console.log("The selectedLanguage and type value is:", selectedLanguage, type);

        console.log("Cart Items:", cartItems);

        if (!cartItems || !Array.isArray(cartItems)) {
            return next(new ErrorHandler("Invalid cart items array", 400));
        }

        // Fetch books based on each item's orderType
        const fetchedBooks = await Promise.all(
            cartItems.map(async (item, index) => { // Capture the index
                console.log("The item value is:", item);
                const { _id, orderType } = item;
console.log("the id and orderType value is:", _id, orderType);
                let bookDetails = await BookList.findById(_id);
                console.log("The bookDetails value is:", bookDetails);
                if (!bookDetails) return { ...item, index }; // Preserve original if not found

                let formattedBook = {
                    index: index + 1, // Preserve the index
                    _id: bookDetails._id,
                    title: bookDetails?.[type].title[selectedLanguage] || bookDetails?.[type].title["en"],
                    description: bookDetails?.[type].shortDescription
                        ? bookDetails?.[type].shortDescription[selectedLanguage] || bookDetails?.[type].shortDescription["en"]
                        : "",
                    selling_price: bookDetails.selling_price,
                    mrp: bookDetails.mrp,
                    quantity: item.quantity || 1,
                    product_image: bookDetails.thumbnail_image || item.product_image,
                    orderType: orderType,
                };

                // Process based on `orderType`
                switch (orderType) {
                    case "ebook":
                        return bookDetails.book_type.ebook ? formattedBook : { ...item, index };

                    case "spiritual":
                        return bookDetails.book_type.spiritual ? formattedBook : { ...item, index };

                    case "hardcover":
                        return bookDetails.book_type.hardcover ? formattedBook : { ...item, index };

                    default:
                        return { ...item, index }; // Retain the original object if `orderType` is unsupported
                }
            })
        );

        res.status(200).json({
            success: true,
            cartItems: fetchedBooks,
            message: "Cart Items Fetched Successfully Based on Selected Language",
        });
    }
);
