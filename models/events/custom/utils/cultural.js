const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const culturalCustomEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    sequence: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: false,
    },
    culturalImage: {
      type: String,
    },
    content: {
      title: languageSchema,
      fullDescription: languageSchema,
      shortDescription: languageSchema,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CustomEventModel",
    },
  },
  {
    timestamps: true,
  }
);

const CulturalCustomEventModel =
  mongoose.models.CulturalCustomEventModel ||
  mongoose.model(
    "CulturalCustomEventModel",
    culturalCustomEventSchema,
    "cultural_custom_event_list"
  );

module.exports = { CulturalCustomEventModel };
