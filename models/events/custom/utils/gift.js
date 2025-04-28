const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const giftCustomEventSchema = new mongoose.Schema(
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

const GiftCustomEventModel =
  mongoose.models.GiftCustomEventModel ||
  mongoose.model(
    "GiftCustomEventModel",
    giftCustomEventSchema,
    "gift_custom_event_list"
  );

module.exports = { GiftCustomEventModel };
