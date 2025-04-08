const mongoose = require("mongoose");

const meditationEventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please provide a valid name"],
  },
  slug: {
    type: String,
    required: [true, "Please provide a valid slug"],
  },
  backgroundType: {
    type: String,
    enum: ["image", "color"],
    default: "image",
  },
  value: {
    type: String,
  },
  scrollId: {
    type: String,
  },
  featheredImage: {
    type: String,
    required: true,
  },
  featheredImageAlignment: {
    type: String,
    enum: ["left", "right"],
    default: "left",
  },
  buttonStatus: {
    type: Boolean,
    default: false,
  },
  buttonTitle: {
    en: { type: String },
    hi: { type: String },
  },
  buttonLink: {
    type: String,
  },
  buttonAlignment: {
    type: String,
  },
  buttonTitleColor: {
    type: String,
  },
  buttonBackgroundColor: {
    type: String,
  },
  buttonIcon: {
    type: String,
  },
  contentSection: [
    {
      title: {
        en: { type: String },
        hi: { type: String },
      },
      shortDescription: {
        en: { type: String },
        hi: { type: String },
      },
    },
  ],
  headerSectionStatus: {
    type: Boolean,
    default: false,
  },
  headerContent: {
    title: {
      en: { type: String },
      hi: { type: String },
    },
    shortDescription: {
      en: { type: String },
      hi: { type: String },
    },
  },
});

const MeditationEvent =
  mongoose.models.MeditationEvent ||
  mongoose.model("MeditationEvent", meditationEventSchema, "meditation_events_lists");

module.exports = { MeditationEvent };
