const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const specialHeaderEventSchema = new mongoose.Schema(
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
      ref: "SpecialHeaderEventModel",
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SpecialEvent",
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

const SpecialHeaderEventModel =
  mongoose.models.SpecialHeaderEventModel ||
  mongoose.model(
    "SpecialHeaderEventModel",
    specialHeaderEventSchema,
    "special_header_events_lists"
  );

module.exports = { SpecialHeaderEventModel };
