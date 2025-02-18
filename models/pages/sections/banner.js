const mongoose = require("mongoose")
const { languageSchema } = require("../../../utils/schema");

const bannerSchema = new mongoose.Schema(
    {
        web:{
            web_images:{
                background_img: { type: String},
                meditation_img: { type: String},
                right_image: { type: String},
                single_image: { type: String},
                maharaj_ji_img: { type: String},
                laptop: { type: String},
            },
            title: languageSchema,
            sub_title: languageSchema,
            description: languageSchema,
            right_content: languageSchema,
            single_content: languageSchema,
            mharaj_name: languageSchema,
        },  
    }
);

const Banner = 
    mongoose.models.banner ||
    mongoose.model("banner", bannerSchema);
module.exports = Banner;