const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const specialEventConfigSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "SpecialEvent",
    },

    aboutSpecialEvent:{
        active: { type: Boolean, default: false },
    },
    specialMidSection:{
        active: { type: Boolean, default: false },
        title: {
            en: String,
            hi: String,
        },
        shortDescription: {
            en: String,
            hi: String,
        },
    },
    specialCulturalSection:{
        active: { type: Boolean, default: false },
        title: {
            en: String,
            hi: String,
        },
        shortDescription: {
            en: String,
            hi: String,
        },
    },
    specialExtraDetailsSection:{
        active: { type: Boolean, default: false },
        title: {
            en: String,
            hi: String,
        },
        shortDescription: {
            en: String,
            hi: String,
        },
    },
    competitionSpecialEventSection: {
      active: { type: Boolean, default: false },
    },
    mainVideoSection: {
        active: { type: Boolean, default: false },
        videoLink: { type: String, default: "" },
    },
    whyJoinEventSection:{
        active: { type: Boolean, default: false },
        title: { type: languageSchema, default: {} },
    },
    faqSection: {
        active: { type: Boolean, default: false },
        title: { type: languageSchema, default: {} },
    },
    gallerySection: {
      active: { type: Boolean, default: false },
      title: { type: languageSchema, default: {} },
    },

  },
  {
    timestamps: true,
  }
);


const SpecialEventConfigModel =
    mongoose.models.SpecialEventConfigModel ||
    mongoose.model("SpecialEventConfigModel", specialEventConfigSchema, "special_event_config")

module.exports = { SpecialEventConfigModel }