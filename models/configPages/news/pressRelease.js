const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const pressReleaseConfigSchema = new mongoose.Schema(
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

const PressReleaseConfig =
  mongoose.models.PressReleaseConfigs ||
  mongoose.model(
    "PressReleaseConfigs",
    pressReleaseConfigSchema,
    "press_release_configs"
  );
module.exports = PressReleaseConfig;
