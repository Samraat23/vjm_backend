const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const sliderCustomEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    deskSliderImage: {
      type: String,
    },
    mobSliderImage: {
      type: String,
    },
    appSliderImage: {
      type: String,
    },
    sequence: {
      type: Number,
      default: 0,
    },
    title: languageSchema,
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CustomEventModel",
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

const SliderCustomEventModel =
  mongoose.models.SliderCustomEventModel ||
  mongoose.model(
    "SliderCustomEventModel",
    sliderCustomEventSchema,
    "slider_custom_event_list"
  );

module.exports = { SliderCustomEventModel };
