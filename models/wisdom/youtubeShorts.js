const mongoose = require("mongoose")
const { languageSchema } = require("../../utils/schema");

const youtubeShortsSchema = new mongoose.Schema(
    {
        thumbnail_image: {
            type: String,
        },
        title: languageSchema,
        sequence: {type: Number},
        youtube_link: {type: String},
        active: { type: Boolean},
    }
);

const YoutubeShorts = 
    mongoose.models.youtubeShorts ||
    mongoose.model("youtubeShorts", youtubeShortsSchema);
module.exports = YoutubeShorts;