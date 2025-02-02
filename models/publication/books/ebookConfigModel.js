const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const publicationEbookConfigSchema = new mongoose.Schema({
  title: {
    type:String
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
  web: {
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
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
    },
    title: languageSchema,
    description: languageSchema,
  },
});

const PublicationEbookConfig =
  mongoose.models.publicationEbookconfigs ||
  mongoose.model("publicationEbookconfigs", publicationEbookConfigSchema);
module.exports = PublicationEbookConfig;
