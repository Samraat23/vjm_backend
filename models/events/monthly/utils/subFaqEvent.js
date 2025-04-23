const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const subFaqEventSchema = new mongoose.Schema(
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
    subEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MonthlySubEventListModel",
    },
    eventId:{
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

const FAQSubEventModel =
  mongoose.models.FAQSubEventModel ||
  mongoose.model("FAQSubEventModel", subFaqEventSchema, "faq_sub_event_lists");

module.exports = { FAQSubEventModel };
