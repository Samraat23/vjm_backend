const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const annuallySubEventListSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid annually Event Title "],
    },
    slug: {
      type: String,
      required: [true, "Please Provide a Valid Slug"],
    },
    shortDescription: {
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
    link: {
      type: String,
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
    contact: {
      type: String,
    },
    content: {
      title: languageSchema,
      location: languageSchema,
      date: languageSchema,
      time: languageSchema,
    },
  },
  {
    timestamps: true,
  }
);

const annuallySubEventListModel =
  mongoose.models.annuallySubEventListModel ||
  mongoose.model(
    "annuallySubEventListModel",
    annuallySubEventListSchema,
    "annually_sub_event_lists"
  );

module.exports = { annuallySubEventListModel };
