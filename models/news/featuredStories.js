const mongoose = require("mongoose")
const { languageSchema } = require("../../utils/schema");

const featuredStoriesSchema = new mongoose.Schema(
    {
        title: {
            type: String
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
        content_type: {
            type: String,
            enum: ["image", "video"],
            required: [true, "Please Select the Content Type"],
        },
        image_content_type:{
            thumbnail_image: {
                type: String,
            },
        },
        readMore: {
            type: Boolean,
        },
        thumbnail_image: {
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

const FeaturedStoriesModel = mongoose.models.featuredstories || mongoose.model("featuredstories", featuredStoriesSchema);
module.exports = FeaturedStoriesModel;