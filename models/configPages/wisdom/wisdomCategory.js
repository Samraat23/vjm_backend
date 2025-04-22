const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const wisdomCategoryConfigSchema = new mongoose.Schema({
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
    advertisement_link: { type: String },
    advertisement_status: { type: Boolean },
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
      advertisement_image: { type: String },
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

const WisdomCategoryConfig =
  mongoose.models.WisdomCategoryConfig ||
  mongoose.model(
    "WisdomCategoryConfig",
    wisdomCategoryConfigSchema,
    "wisdom_category_configs"
  );

module.exports = WisdomCategoryConfig;
