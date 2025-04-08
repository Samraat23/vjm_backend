const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");

const subEventScheduleSchema = new mongoose.Schema(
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
      location: languageSchema,
      dateTime: languageSchema,
    },
  },
  { timestamps: true }
);

const SubEventScheduleModel =
  mongoose.models.SubEventScheduleModel ||
  mongoose.model(
    "SubEventScheduleModel",
    subEventScheduleSchema,
    "sub_events_schedule_lists"
  );

module.exports = SubEventScheduleModel;
