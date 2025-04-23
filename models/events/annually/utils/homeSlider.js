const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const homeEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    sequence: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
    sliderImage: {
      type: String,
    },
    title: languageSchema,
    description: languageSchema,
    date: languageSchema,
    location: {
      Address: languageSchema,
      city: languageSchema,
    },
    time: String,
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AnnuallyEvent",
    },
  },
  {
    timestamps: true,
  }
);

const HomeEventModel =
  mongoose.models.HomeEventModel ||
  mongoose.model("HomeEventModel", homeEventSchema, "annually_hero_slider_lists");

module.exports = { HomeEventModel };
