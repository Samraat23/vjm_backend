const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const meditationCompetitionSchema = new mongoose.Schema(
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
    iconImage: {
      type: String,
    },
    competitionImage: {
      type: String,
    },
    content: {
      title: languageSchema,
      competitonTitle: languageSchema,
      competitonDesciption: languageSchema,
      topic: languageSchema,
      topicDesciption: languageSchema,
      buttonText: languageSchema,
    },
    links: {
      type: String,
    },
    buttonStatus: {
      type: Boolean,
      default: false,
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

const MeditationCompetitionModel =
  mongoose.models.MeditationCompetitionModel ||
  mongoose.model(
    "MeditationCompetitionModel",
    meditationCompetitionSchema,
    "meditation_competition_event_list"
  );

module.exports = { MeditationCompetitionModel };
