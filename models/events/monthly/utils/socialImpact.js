const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const socialImpactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    thumbnailImage: {
      type: String,
    },
    link: {
      type: String,
    },
    sequence: {
      type: Number,
      default: 0,
    },

    content: {
      title: languageSchema,
    },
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

const socialImpactModel =
  mongoose.models.socialImpactModel ||
  mongoose.model(
    "socialImpactModel",
    socialImpactSchema,
    "social_impact_event_list"
  );

module.exports = { socialImpactModel };
