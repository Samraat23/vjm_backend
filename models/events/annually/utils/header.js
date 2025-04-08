const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");

const headerEventSchema = new mongoose.Schema(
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
      ref: "headerEventModel",
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AnnuallyEvent",
    },
    button: {
      type: Boolean,
      default: false,
    },
    buttonText: languageSchema,
    Link: {
      type: String,
    },
    buttongBgColor: {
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

const headerEventModel =
  mongoose.models.headerEventModel ||
  mongoose.model("headerEventModel", headerEventSchema, "header_events_lists");

module.exports = { headerEventModel };
