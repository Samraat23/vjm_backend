const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const competitionSchema = new mongoose.Schema(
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
      ref: "SpecialEvent",
    },
  },
  {
    timestamps: true,
  }
);

const SpecialCompetitionModel =
  mongoose.models.SpecialCompetitionModel ||
  mongoose.model(
    "SpecialCompetitionModel",
    competitionSchema,
    "special_competition_event_list"
  );

module.exports = { SpecialCompetitionModel };
