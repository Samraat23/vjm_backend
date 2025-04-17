const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const publicationJeevanSanchetnaConfigSchema = new mongoose.Schema({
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
      configCardDescription: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
      fulldescription: languageSchema,
      configCardDescription: languageSchema,
    },
    contactUs: {
      shortDescription: languageSchema,
      address: languageSchema,
      contact: { type: String },
      eMail: { type: String },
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

const PublicationJeevanSanchetnaConfig =
  mongoose.models.PublicationJeevanSanchetnaConfig ||
  mongoose.model(
    "PublicationJeevanSanchetnaConfig",
    publicationJeevanSanchetnaConfigSchema,
    "publication_jeevan_sanchetna_configs"
  );
module.exports = PublicationJeevanSanchetnaConfig;
