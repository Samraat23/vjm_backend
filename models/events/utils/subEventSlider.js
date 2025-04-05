const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const sliderSubEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    sliderImage: {
      type: String,
    },
    sequence: {
      type: Number,
      default: 0,
    },
    subEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MonthlySubEventListModel",
    },
    eventId:{
      type: mongoose.Schema.Types.ObjectId,
      ref: "MonthlyEvent",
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

const SliderSubEventModel =
  mongoose.models.SliderSubEventModel ||
  mongoose.model(
    "SliderSubEventModel",
    sliderSubEventSchema,
    "slider_sub_events_lists"
  );

module.exports = { SliderSubEventModel };
