const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const featuredStoriesConfigSchema = new mongoose.Schema({
  metaTitle: {
    type: String,
  },
  metaDescription: {
    type: String,
  },
  metaKeyword: {
    type: String,
  },
  web: {
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
      advertisementImage: { type: String},
    },
    desk: {
      title: languageSchema,
      description: languageSchema,
      fulldescription: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
      fulldescription: languageSchema,
    },
    advertisementLink: { type:String},
    advertisementStatus: { type: Boolean}
  },
  app: {
    app_images: {
      app_banner_image: { type: String },
      app_thumbnail_image: {type: String},
    },
    title: languageSchema,
    description: languageSchema,
    configCardDescription: languageSchema,
  },
});

const FeaturedStoriesConfig =
  mongoose.models.featuredStoriesConfigs ||
  mongoose.model("featuredStoriesConfigs", featuredStoriesConfigSchema);
module.exports = FeaturedStoriesConfig;
