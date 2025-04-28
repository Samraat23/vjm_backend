const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const benefitCustomEventSchema = new mongoose.Schema(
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

const BenefitCustomEventModel =
  mongoose.models.BenefitCustomEventModel ||
  mongoose.model(
    "BenefitCustomEventModel",
    benefitCustomEventSchema,
    "benefit_custom_event_list"
  );

module.exports = { BenefitCustomEventModel };
