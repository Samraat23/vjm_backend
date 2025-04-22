const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const wisdomDetailsConfigSchema = new mongoose.Schema({
  metaTitle: {
    type: String,
  },
  metaDescription: {
    type: String,
  },
  metaKeyword: {
    type: String,
  },
  customCode: {
    type: String,
  },
  seoImage: {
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

const WisdomDetailsConfig =
  mongoose.models.WisdomDetailsConfig ||
  mongoose.model(
    "WisdomDetailsConfig",
    wisdomDetailsConfigSchema,
    "wisdom_details_configs"
  );
module.exports = WisdomDetailsConfig;
