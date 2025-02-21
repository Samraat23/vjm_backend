const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const publicationNewsLatterConfigSchema = new mongoose.Schema({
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
      advertisement_image: { type: String},
    },
    advertisement_link: { type: String},
    advertisement_status: { type: Boolean},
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

const PublicationNewsLatterConfig =
  mongoose.models.publicationNewsLatterconfigs ||
  mongoose.model("publicationNewsLatterconfigs", publicationNewsLatterConfigSchema);
module.exports = PublicationNewsLatterConfig;
