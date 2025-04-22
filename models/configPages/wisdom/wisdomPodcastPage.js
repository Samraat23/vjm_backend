const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const wisdomPodcastConfigPageSchema = new mongoose.Schema({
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

const WisdomPodcastPageConfig =
  mongoose.models.WisdomPodcastPageConfig ||
  mongoose.model(
    "WisdomPodcastPageConfig",
    wisdomPodcastConfigPageSchema,
    "wisdom_podcast_page_configs"
  );
module.exports = WisdomPodcastPageConfig;
