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
  web: {
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
      thumbnail_image: {type: String},
      addImage: {type: String}
    },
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
    contactUs:{
      shortDescription: languageSchema,
      address: languageSchema,
      contact: { type: String},
      eMail: { type: String}
    },
    formData: {
      name: { type: String},
      email: { type: String},
      message: { type: String}
    }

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

const PublicationJeevanSanchetnaConfig =
  mongoose.models.publicationJeevanSanchetnaconfigs ||
  mongoose.model("publicationJeevanSanchetnaconfigs", publicationJeevanSanchetnaConfigSchema);
module.exports = PublicationJeevanSanchetnaConfig;
