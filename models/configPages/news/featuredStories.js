const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const featuredStoriesConfigSchema = new mongoose.Schema(
  {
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
      advertisementLink: { type: String },
      advertisementStatus: { type: Boolean },
      webImages: {
        deskBannerImage: { type: String },
        mobBannerImage: { type: String },
        advertisementImage: { type: String },
      },
      desk: {
        title: languageSchema,
        description: languageSchema,
        fullDescription: languageSchema,
      },
      mob: {
        title: languageSchema,
        description: languageSchema,
        fullDescription: languageSchema,
      },
    },
    app: {
      appImages: {
        appBannerImage: { type: String },
        appThumbnailImage: { type: String },
      },
      title: languageSchema,
      description: languageSchema,
      configCardDescription: languageSchema,
    },
  },
  {
    timestamps: true,
  }
);

const FeaturedStoriesConfig =
  mongoose.models.FeaturedStoriesConfig ||
  mongoose.model(
    "FeaturedStoriesConfig",
    featuredStoriesConfigSchema,
    "featured_stories_configs"
  );
module.exports = FeaturedStoriesConfig;
