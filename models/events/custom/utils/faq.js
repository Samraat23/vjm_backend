const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const faqCustomEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    sequence: {
      type: Number,
      default: 0,
    },
    content: {
      question: languageSchema,
      answer: languageSchema,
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

const FAQCustomEventModel =
  mongoose.models.FAQCustomEventModel ||
  mongoose.model(
    "FAQCustomEventModel",
    faqCustomEventSchema,
    "faq_custom_event_list"
  );

module.exports = { FAQCustomEventModel };
