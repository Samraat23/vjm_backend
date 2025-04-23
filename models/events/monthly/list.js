const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const monthlyEventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please Provide a Valid Monthly Event Title "],
  },
  slug: {
    type: String,
    required: [true, "Please Provide a Valid Slug"],
  },
  title: {
    en: String,
    hi: String,
  },
  sequence: {
    type: Number,
  },
  metaTitle: {
    type: String,
  },
  metaDescription: {
    type: String,
  },
  metaKeywords: {
    type: String,
  },
  active: {
    type: Boolean,
    default: false,
  },
});

monthlyEventSchema.index({ title: true });
monthlyEventSchema.index({ slug: true }, { unique: true });

const MonthlyEvent =
  mongoose.models.MonthlyEvent ||
  mongoose.model("MothlyEvent", monthlyEventSchema, "monthly_events_lists");

module.exports = { MonthlyEvent };
