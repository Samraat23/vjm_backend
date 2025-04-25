const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const specialBenefitesSliderEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    logoImage: {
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

const SpecialBenefitsSliderEventModel =
  mongoose.models.SpecialBenefitsSliderEventModel ||
  mongoose.model(
    "SpecialBenefitsSliderEventModel",
    specialBenefitesSliderEventSchema,
    "benefites_slider_special_events_lists"
  );

module.exports = { SpecialBenefitsSliderEventModel };
