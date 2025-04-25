const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const specialGiftSliderEventSchema = new mongoose.Schema(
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
    content: {
      title: languageSchema,
      description: languageSchema,
    },

    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SpecialEvent",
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

const SpecialgiftSliderEventModel =
  mongoose.models.SpecialgiftSliderEventModel ||
  mongoose.model(
    "SpecialgiftSliderEventModel",
    specialGiftSliderEventSchema,
    "gift_slider_special_events_lists"
  );

module.exports = { SpecialgiftSliderEventModel };
