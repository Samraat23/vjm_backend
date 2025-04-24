const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const meditationCulturalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    sequence: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: false,
    },
    culturalImage: {
      type: String,
    },
    content: {
      title: languageSchema,
      fullDescription: languageSchema,
      shortDescription: languageSchema,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MeditationEvent",
    },
  },
  {
    timestamps: true,
  }
);

const MeditationCulturalModel =
  mongoose.models.MeditationCulturalModel ||
  mongoose.model(
    "MeditationCulturalModel",
    meditationCulturalSchema,
    "meditation_cultural_event_list"
  );

module.exports = { MeditationCulturalModel };
