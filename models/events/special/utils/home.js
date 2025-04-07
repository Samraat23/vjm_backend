const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const homeEventSchema = new mongoose.Schema(
  {
    backgroundImage: {
      type: String,
    },
    title: languageSchema,
    date: languageSchema,
    location: {
      Address: languageSchema,
      city: languageSchema,
    },
    time: Number,
    description: languageSchema,
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SpecialEvent",
    },
  },
  {
    timestamps: true,
  }
);

const HomeEventModel =
  mongoose.models.HomeEventModel ||
  mongoose.model("HomeEventModel", homeEventSchema, "home_events_lists");

module.exports = { HomeEventModel };
