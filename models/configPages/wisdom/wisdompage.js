const mongoose = require("mongoose");
const {languageSchema} = require("../../../utils/schema");

const wisdomConfigPageSchema = new mongoose.Schema({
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
    advertisement_link: { type: String},
    advertisement_status: { type: Boolean},
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
      advertisement_image: { type: String},
    },
    desk: {
      title: languageSchema,
      description: languageSchema,
      
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
    },
    bannerStatus: {
      type: Boolean,
      default: false,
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

const WisdomPageConfig =
  mongoose.models.wisdomconfigpages ||
  mongoose.model("wisdomconfigpages", wisdomConfigPageSchema);
module.exports = WisdomPageConfig;