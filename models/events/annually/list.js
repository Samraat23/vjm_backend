const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const annuallyEventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please Provide a Valid annually Event Title "],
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

annuallyEventSchema.index({ title: true });
annuallyEventSchema.index({ slug: true }, { unique: true });

const AnnuallyEvent =
  mongoose.models.AnnuallyEvent ||
  mongoose.model("AnnuallyEvent", annuallyEventSchema, "annually_events_lists");

module.exports = { AnnuallyEvent };
