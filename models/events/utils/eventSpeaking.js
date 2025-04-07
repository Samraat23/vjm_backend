const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const subEventSpeakingSchema = new mongoose.Schema(
  {
    name: { type: String },
    sequence: {
      type: Number,
    },
    active: { 
      type: Boolean,
      default: false
     },
    logoImage: { type: String },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MonthlyEvent",
    },
    subEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MonthlySubEventListModel",
    },
    content: {
      title: languageSchema,
    },
  },
  { timestamps: true }
);

const SubEventSpeakingModel =
  mongoose.models.SubEventSpeakingModel ||
  mongoose.model(
    "EventSpeakingModel",
    subEventSpeakingSchema,
    "events_speaking_lists"
  );

module.exports = SubEventSpeakingModel;
