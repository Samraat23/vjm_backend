const mongoose = require("mongoose")
const { languageSchema } = require("../../utils/schema");

const pressReleaseSchema = new mongoose.Schema(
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
        createdAt: {
            type: Date,
            default: Date.now
        }
    },{
        timestamps: true
    }
)

const PressReleaseModel = mongoose.models.pressrelease || mongoose.model("pressrelease", pressReleaseSchema);
module.exports = PressReleaseModel;