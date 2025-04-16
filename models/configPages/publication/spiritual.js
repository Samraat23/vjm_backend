const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const publicationSpiritualConfigSchema = new mongoose.Schema({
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
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
      thumbnail_image: { type: String },
      advertisement_image: { type: String },
    },
    advertisement_link: { type: String },
    advertisement_status: { type: Boolean },
    desk: {
      title: languageSchema,
      description: languageSchema,
      fulldescription: languageSchema,
      otherDescription: languageSchema,
      configCardDescription: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
      fulldescription: languageSchema,
      otherDescription: languageSchema,
      configCardDescription: languageSchema,
    },
  },
  app: {
    app_images: {
      app_banner_image: { type: String },
      app_thumbnail_image: { type: String },
    },
    title: languageSchema,
    description: languageSchema,
    configCardDescription: languageSchema,
  },
});

const PublicationSpiritualConfig =
  mongoose.models.PublicationSpiritualConfig ||
  mongoose.model(
    "PublicationSpiritualConfig",
    publicationSpiritualConfigSchema,
    "publication_spiritual_configs"
  );
module.exports = PublicationSpiritualConfig;
