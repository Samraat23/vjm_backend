const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const wisdomPrayerConfigSchema = new mongoose.Schema({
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
      advertisement_image: { type: String },
    },
    advertisement_link: { type: String },
    advertisement_status: { type: Boolean },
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

const WisdomPrayerConfig =
  mongoose.models.WisdomPrayerConfig ||
  mongoose.model(
    "WisdomPrayerConfig",
    wisdomPrayerConfigSchema,
    "wisdom_prayer_page_configs"
  );
module.exports = WisdomPrayerConfig;
