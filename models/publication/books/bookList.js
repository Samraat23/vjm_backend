const mongoose = require("mongoose");

const bookListSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Please Provide a Valid Wisdom Podcast Album Title"],
        },
        slug: {
            type: String,
            required: true,
            unique: true,
        },
        shortDescription: {
            type: String,
            required: [true, "Please Provide a Short Description of Podcast Album"],
        },
        active: {
            type: Boolean,
            default: false,
        },
        mrp: {
            type: Number,
            default: 0
        },
        selling_price: {
            type: Number,
            default: 0
        },
        edition: {
            type: String
        },
        no_of_pages: {
            type: Number
        },
        sku_code: {
            type: String,
        },
        isbn_code: {
            type: String,
        },
        sequence: {
            type: Number,
        },
        rating: {
            type: Number,
        },
        language: {
            type: String,
            enum: ["hi", "en"],
            default: "en",
        },
        publish_date: {
            type: Date,
            default: Date.now,
            validate: {
                validator: function (value) {
                    return value instanceof Date;
                },
                message: "Invalid date format"
            }
        },
        metaTitle: {
            type: String,
        },
        metaDescription: {
            type: String,
        },
        metaKeywords: {
            type: String,
        },
        tags: [{ type: mongoose.Schema.ObjectId, ref: "tags" }],
        categories: [{ type: mongoose.Schema.ObjectId, ref: "publicationcategories" }],
        authors: [{ type: mongoose.Schema.ObjectId, ref: "authors" }],
        publishers: [{ type: mongoose.Schema.ObjectId, ref: "publishers" }],
        book_type: {
            type: String,
            enum: ["ebook", "spiritual"],
            defualt: "ebook"
        },
        spiritual_book: {
            type: new mongoose.Schema({
                height: { type: Number, required: true, min: [1, "Height must be positive"] },
                width: { type: Number, required: true, min: [1, "Width must be positive"] },
                weight: { type: Number, required: true, min: [1, "Weight must be positive"] }
            }, { _id: false }),
            required: function () {
                return this.book_type === "spiritual";
            }
        },
        desk_banner_image: {
            type: String,
        },
        mob_banner_image: {
            type: String,
        },
        thumbnail_image: {
            type: String,
        },
        featured_image: {
            type: String,
        },
        web: {
            title: {
                en: {
                    type: String,
                },
                hi: {
                    type: String,
                },
            },
            description: {
                en: {
                    type: String,
                },
                hi: {
                    type: String,
                },
            },
            shortDescription: {
                en: {
                    type: String,
                },
                hi: {
                    type: String,
                },
            },
            active: {
                type: Boolean,
                default: false,
            },
        },
        app: {
            title: {
                en: {
                    type: String,
                },
                hi: {
                    type: String,
                },
            },
            description: {
                en: {
                    type: String,
                },
                hi: {
                    type: String,
                },
            },
            shortDescription: {
                en: {
                    type: String,
                },
                hi: {
                    type: String,
                },
            },
            active: {
                type: Boolean,
            },
        },
    },
    {
        timestamps: true,
    }
);

const BookList = mongoose.models.booklists || mongoose.model("booklists", bookListSchema);
module.exports = BookList;