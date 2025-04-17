const mongoose = require("mongoose")
const { languageSchema } = require("../../utils/schema");


// Schema for contentItems array
const contentItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["video", "image"],
      required: true,
    },
    value: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);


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
        customCode:{
            type:String
          },
          seoImage:{
            type:String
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
        contentItems: { type: [contentItemSchema], default: [] },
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