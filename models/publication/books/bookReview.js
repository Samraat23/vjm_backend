const mongoose = require("mongoose");

const bookReviewSchema = new Schema({
    user: {
        type: mongoose.Schema.ObjectId
    },
    review: {
        type: text,
    },
    active: {
        type: Boolean,
        default: false,
    },
    bookId: {
        type: mongoose.Schema.ObjectId,
        ref: "books"
    }

})

const BookReview = mongoose.models.bookreviews || mongoose.model("bookreviews", bookReviewSchema);
module.exports = BookReview;