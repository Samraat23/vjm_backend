const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const meditationEventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please Provide a Valid Meditation Event Title "],
  },
  slug: {
    type: String,
    required: [true, "Please Provide a Valid Slug"],
  },
  sequence: {
    type: Number,
  },
  metaTitle: {
    type: String,
  },
  metaDescription: {
    type: String,
  },
  metaKeywords: {
    type: String,
  },
  content: {
    title: languageSchema,
    eventLocation: languageSchema,
  },
  active: {
    type: Boolean,
    default: false,
  },
});

meditationEventSchema.index({ title: true });
meditationEventSchema.index({ slug: true }, { unique: true });

const MeditationEvent =
  mongoose.models.MeditationEvent ||
  mongoose.model(
    "MeditationEvent",
    meditationEventSchema,
    "meditation_events_lists"
  );

module.exports = { MeditationEvent };
