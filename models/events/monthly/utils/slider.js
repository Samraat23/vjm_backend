const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const sliderEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],        
     
    },
    sliderImage: {
      type: String,
    },
    appImage:{
      type: String,
    },
    webAppImage:{
      type: String,
    },
    sequence: {
      type: Number,
      default: 0,
    },
    title: languageSchema,
    eventId: {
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

const SliderEventModel =
  mongoose.models.SliderEventModel ||
  mongoose.model("SliderEventModel", sliderEventSchema, "slider_events_lists");

module.exports = { SliderEventModel };
