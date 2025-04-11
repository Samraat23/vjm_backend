const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const specialEventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please Provide a Valid special Event Title "],
  },
  slug: {
    type: String,
    required: [true, "Please Provide a Valid Slug"],
  },
  title: {
    en: String,
    hi: String,
  },
  links: {
    type: String,
  },
  sequence: {
    type: Number,
  },
  startDateTime: {
    type: Date,
  },
  endDateTime: {
    type: Date,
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
  shortDescription: languageSchema,
  fullDescription: languageSchema,
  active: {
    type: Boolean,
    default: false,
  },
});

specialEventSchema.index({ title: true });
specialEventSchema.index({ slug: true }, { unique: true });

const SpecialEvent =
  mongoose.models.SpecialEvent ||
  mongoose.model("SpecialEvent", specialEventSchema, "special_events_lists");

module.exports = { SpecialEvent };
