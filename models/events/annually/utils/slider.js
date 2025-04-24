const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const annuallySliderSchema = new mongoose.Schema(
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
      ref: "AnnuallyEvent",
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

const AnnuallySliderModel =
  mongoose.models.AnnuallySliderModel ||
  mongoose.model(
    "AnnuallySliderModel",
    annuallySliderSchema,
    "annually_slider_lists"
  );

module.exports = { AnnuallySliderModel };
