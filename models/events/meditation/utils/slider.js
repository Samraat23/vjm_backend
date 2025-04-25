const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const meditationSliderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    deskSliderImage: {
      type: String,
    },
    mobSliderImage: {
      type: String,
    },
    appSliderImage: {
      type: String,
    },
    sequence: {
      type: Number,
      default: 0,
    },
    title: languageSchema,
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MeditationEvent",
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

const MeditationSliderModel =
  mongoose.models.MeditationSliderModel ||
  mongoose.model(
    "MeditationSliderModel",
    meditationSliderSchema,
    "meditation_slider_lists"
  );

module.exports = { MeditationSliderModel };
