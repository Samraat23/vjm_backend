const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const customEventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please Provide a Valid annually Event Title "],
  },
  slug: {
    type: String,
    required: [true, "Please Provide a Valid Slug"],
  },
  eventType: {
    type: String,
    enum: ["annually", "special", "meditation"],
    defautl: "annually",
  },
  title: languageSchema,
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

customEventSchema.index({ "title.en": true });
customEventSchema.index({ "title.hi": true });
customEventSchema.index({ slug: true }, { unique: true });
customEventSchema.index({ active: true }, { type: Boolean });

const CustomEventModel =
  mongoose.models.CustomEventModel ||
  mongoose.model("CustomEventModel", customEventSchema, "custom_event_lists");

module.exports = { CustomEventModel };
