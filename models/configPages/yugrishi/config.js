const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const mainPageConfig = new mongoose.Schema(
    {
        metaTitle: {
            type: String,
            require: [true, "Please Provide a Valid Meta Tilte"]
        },
        metaDescription: {
            type: String,
            require: [true, "Please Provide a Valid Meta Description"]
        },
        metaKeyword: {
            type: String,
            require: [true, "Please Provide a Valid Meta Keyword"]
        },
        web: {
            web_images:{
                video_banner_image: {
                    type: String
                },
                online_pooja_image: {
                    type: String
                },
                offline_pooja_image: {
                    type: String
                },
            },
            overviewSection:{
                title: languageSchema,
                shortDescription: languageSchema,
                fullDescription: languageSchema,
            },
            videoSection: {
                video_link:{
                    type: String
                }
            },
            poojaModelSection:{
                mainTitle: languageSchema,
                onlinePoojaTitle: languageSchema,
                offlinePoojaTitle: languageSchema
            }
        }
    }
)



const MainPageConfig = 
    mongoose.models.mainpageconfig ||
    mongoose.model("mainpageconfig", mainPageConfig);
module.exports = MainPageConfig;