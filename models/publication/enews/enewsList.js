const mongoose = require("mongoose");

const enewsListSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Please Provide a Valid Wisdom Enews List Name"],
        },
        sequence: {
            type: Number,
        },
        thumbnail_image: {
            type: String,
        },
        download_file:{
            type: String,
        },
        web: {
            title: {
                en: String,
                hi: String,
            },
            description: {
                en: String,
                hi: String,
            },
            active: {
                type: Boolean,
                default: false,
            },
        },
        app: {
            title: {
                en: String,
                hi: String,
            },
            description: {
                en: String,
                hi: String,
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
    },
    {
        timestamps: true,
    }
);

const EnewsList = mongoose.models.enewslists || mongoose.model("enewslists", enewsListSchema);
module.exports = EnewsList;