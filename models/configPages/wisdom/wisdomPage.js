const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

// Want To Explore Section
const wantToExploreSchema = new mongoose.Schema(
  {
    thumbnailImage: { type: String },
    sequence: { type: Number },
    contentType: { type: String },
    sort: { type: String },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WisdomCategory",
    },
  },
  { _id: false }
);

const wisdomPageConfigSchema = new mongoose.Schema({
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
    bannerStatus: {
      type: Boolean,
      default: false,
    },
  },

  app: {
    mainTopSection: {
      thumbnailImage: { type: String },
      videoLink: { type: String },
      title: languageSchema,
    },
    wantToExploreSection: [wantToExploreSchema],
    bookSection: {
      thumbnailImage: { type: String },
      title: languageSchema,
    },
    quoteSection: {
      thumbnailImage: { type: String },
      title: languageSchema,
    },
  },
});

const WisdomPageConfig =
  mongoose.models.WisdomPageConfig ||
  mongoose.model(
    "WisdomPageConfig",
    wisdomPageConfigSchema,
    "wisdom_page_configs"
  );
module.exports = WisdomPageConfig;
