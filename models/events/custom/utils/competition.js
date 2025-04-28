const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const competitionCustomEventSchema = new mongoose.Schema(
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
      ref: "CustomEventModel",
    },
  },
  {
    timestamps: true,
  }
);

const CompetitionCustomEventModel =
  mongoose.models.CompetitionCustomEventModel ||
  mongoose.model(
    "CompetitionCustomEventModel",
    competitionCustomEventSchema,
    "competition_custom_event_list"
  );

module.exports = { CompetitionCustomEventModel };
