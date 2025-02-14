const mongoose = require("mongoose");
const {languageSchema} = require("../../../utils/schema");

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
  web: {
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
      card1_image: {type: String},
      card2_image: {type: String},
      card3_image: {type: String},
    },
    desk: {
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
      }
    }, 
    mob: {
      title: languageSchema,
      description: languageSchema,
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
  mongoose.models.publicationconfigpages ||
  mongoose.model("publicationconfigpages", publicationConfigPageSchema);
module.exports = PublicationPageConfig;