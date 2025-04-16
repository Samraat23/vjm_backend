const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

// Main Page Model
const mainPageConfigSchema = new mongoose.Schema(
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
        customCode:{
          type:String
        },
        seoImage:{
          type:String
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

// List Page Model
const listPageConfigSchema = new mongoose.Schema({
  metaTitle: {
    type: String,
  },
  metaDescription: {
    type: String,
  },
  metaKeyword: {
    type: String,
  },
  customCode:{
    type:String
  },
  seoImage:{
    type:String
  },
  
  web: {
    advertisement_link: { type: String},
    advertisement_status: { type: Boolean},
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
      advertisement_image: { type: String},
    },
    desk: {
      title: languageSchema,
      description: languageSchema,
      
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
    },
    bannerStatus: {
      type: Boolean,
      default: false,
    },
  },
  app: {
    app_images: {
      app_banner_image: { type: String },
    },
    title: languageSchema,
    description: languageSchema,
  },
});


module.exports = {
    MainPageConfigModel : mongoose.models.MainPageConfigModel || mongoose.model("MainPageConfigModel", mainPageConfigSchema, "pooja_main_page_configs"),
    ListPageConfigModel :  mongoose.models.ListPageConfigModel || mongoose.model("ListPageConfigModel", listPageConfigSchema, "pooja_list_page_configs")
}