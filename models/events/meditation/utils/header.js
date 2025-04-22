const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const meditationHeaderEventSchema = new mongoose.Schema(
  {
    title: languageSchema,
    sectionId: {
      type: String,
    },
    sequence: {
      type: Number,
    },
    parent: {
      type: Boolean,
      default: false,
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MeditationHeaderEventModel",
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MeditationEvent",
    },
    button: {
      type: Boolean,
      default: false,
    },
    buttonText: languageSchema,
    Link: {
      type: String,
    },
    buttonBgColor: {
      type: String,
    },
    buttonTextColor: {
      type: String,
    },
    active: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const MeditationHeaderEventModel =
  mongoose.models.MeditationHeaderEventModel ||
  mongoose.model(
    "MeditationHeaderEventModel",
    meditationHeaderEventSchema,
    "meditation_header_events_lists"
  );

module.exports = { MeditationHeaderEventModel };
