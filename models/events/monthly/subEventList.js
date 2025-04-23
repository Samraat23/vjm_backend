const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const monthlySubEventListSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid Monthly Event Title "],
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
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MonthlyEvent",
      required: [true, "Please Provide a Valid Event ID"],
    },
    endDateTime: {
      type: Date,
    },
    link: {
      type: String,
    },
    videoLink: {
      type: String,
    },
    locationLink: {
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
    active: {
      type: Boolean,
      default: false,
    },
    contact: {
      type: String,
    },
    content: {
      title: languageSchema,
      location: languageSchema,
      date: languageSchema,
      time: languageSchema,
      about: languageSchema,
      video: languageSchema,
    },
  },
  {
    timestamps: true,
  }
);

const MonthlySubEventListModel =
  mongoose.models.MonthlySubEventListModel ||
  mongoose.model(
    "MonthlySubEventListModel",
    monthlySubEventListSchema,
    "monthly_sub_event_lists"
  );

module.exports = { MonthlySubEventListModel };
