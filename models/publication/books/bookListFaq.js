const mongoose = require("mongoose");

const bookListFAQSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            require: [true, "Please Provide a Valid Name"]
        },
        sequence: {
            type: Number,
        },
        type: {
            type: String,
            enum: ["spiritual", "ebook", "jeeven", "enews"],
            default: "spiritual",
        },
        web: {
            question: {
                en: String,
                hi: String
            },
            answer: {
                en: String,
                hi: String,
            },
            active: {
                type: Boolean,
                default: false,
            },
        },
        app:{
            question:{
                en:String,
                hi:String
            },
            answer:{
                en:String,
                hi:String,
            },
            active: {
                type: Boolean,
                default: false,
            },
        },
        active: {
            type: Boolean,
            default: false,
        },
    }
)

const BookListFAQ = mongoose.models.BookListFAQ || mongoose.model("BookListFAQ", bookListFAQSchema, "book_list_faqs");
module.exports = BookListFAQ;
