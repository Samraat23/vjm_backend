const mongoose = require("mongoose");
const { languageSchema } = require("../utils/schema");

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
  desk_banner_image: {
    type: String,
  },
  mob_banner_image: { type: String },
  app_banner_image: { type: String },
  web: {
    desk: {
      title: languageSchema,
      description: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
    },
  },
  app: {
    title: languageSchema,
    description: languageSchema,
  },
});

module.exports = {
  WisdomPageConfig:
    mongoose.model.wisdomconfigpages ||
    mongoose.model("wisdomconfigpages", wisdomConfigPageSchema),
};
