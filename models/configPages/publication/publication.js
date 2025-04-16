const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const publicationConfigPageSchema = new mongoose.Schema({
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
      card1_image: { type: String },
      card2_image: { type: String },
      card3_image: { type: String },
      maharaj_ji_image: { type: String },
      advertisement_image: { type: String },
    },
    advertisement_link: { type: String },
    advertisement_status: { type: Boolean },
    desk: {
      title: languageSchema,
      description: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
    },
    section1: {
      card1: {
        title: languageSchema,
        shortDescription: languageSchema,
      },
      card2: {
        title: languageSchema,
        shortDescription: languageSchema,
      },
      card3: {
        title: languageSchema,
        shortDescription: languageSchema,
      },
    },
    section2: {
      title: languageSchema,
      shortDescription: languageSchema,
      ourBookDescription: languageSchema,
    },
    section3: {
      title: languageSchema,
      shortDescription: languageSchema,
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

const PublicationPageConfig =
  mongoose.models.PublicationPageConfig ||
  mongoose.model(
    "PublicationPageConfig",
    publicationConfigPageSchema,
    "publication_page_configs"
  );
module.exports = PublicationPageConfig;
