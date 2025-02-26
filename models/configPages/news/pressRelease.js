const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const pressReleaseConfigSchema = new mongoose.Schema({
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
    advertisement_link: { type:String},
    advertisement_status: { type: Boolean},
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
      advertisement_image: { type: String},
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

const PressReleaseConfig =
  mongoose.models.pressReleaseConfigs ||
  mongoose.model("pressReleaseConfigs", pressReleaseConfigSchema);
module.exports = PressReleaseConfig;
