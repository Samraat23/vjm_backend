const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const headerCustomEventSchema = new mongoose.Schema(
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
      ref: "HeaderCustomEventModel",
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CustomEventModel",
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

const HeaderCustomEventModel =
  mongoose.models.HeaderCustomEventModel ||
  mongoose.model(
    "HeaderCustomEventModel",
    headerCustomEventSchema,
    "header_custom_event_list"
  );

module.exports = { HeaderCustomEventModel };
