const mongoose = require("mongoose")
const { languageSchema } = require("../../utils/schema");

const featuredStoriesSchema = new mongoose.Schema(
    {
        title: {
            type: String
        },
        slug: {
            type: String,
            required: true,
            unique: true,
        },
        sequence: {
            type: Number
        },
        metaTitle: {
            type: String,
        },
        metaDescription: {
            type: String,
        },
        metaKeyword: {
            type: String,
        },
        readMore: {
            type: Boolean,
        },
        thumbnailImage: {
            type: String,
        },
        active: {
            type: Boolean
        },
        web: {
            active: {
                type: Boolean,
                default: false,
            },
            title: languageSchema,
            shortDescription: languageSchema,
            description: languageSchema,
        },
        app: {
            active: {
                type: Boolean,
                default: false,
            },
            title: languageSchema,
            shortDescription: languageSchema,
            description: languageSchema,
        },
    },{
        timestamps: true
    }
)

const FeaturedStoriesModel = mongoose.models.featuredstories || mongoose.model("featuredstories", featuredStoriesSchema, "featured_stories");
module.exports = FeaturedStoriesModel;