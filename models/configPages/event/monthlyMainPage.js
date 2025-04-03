const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const monthlyEventConfigSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "MothlyEvent",
    },

    timerCountdownSection: {
      active: { type: Boolean, default: false },
      title: { type: languageSchema, default: {} },
      shortDescription: { type: languageSchema, default: {} },
    },

    aboutEventMultipleVideoSection: {
      active: { type: Boolean, default: false },
      videoLink: { type: [String], default: [] },
      content: { type: languageSchema, default: {} },
    },

    upcomingProgramSection: {
      active: { type: Boolean, default: false },
      title: { type: languageSchema, default: {} },
    },

    overviewSection: {
      active: { type: Boolean, default: false },
      backgroundImage: { type: String, default: "" },
      textAlignment: { type: String, default: "" },
      content: {
        title: { type: languageSchema, default: {} },
        description: { type: languageSchema, default: {} },
      },
    },

    commonDetailSection: {
      active: { type: Boolean, default: false },
      description: { type: languageSchema, default: {} },
    },

    mainVideoSection: {
      active: { type: Boolean, default: false },
      videoLink: { type: String, default: "" },
    },

    eventCalendarSection: {
      active: { type: Boolean, default: false },
      title: { type: languageSchema, default: {} },
    },

    upcomingEventSection: {
      active: { type: Boolean, default: false },
      title: { type: languageSchema, default: {} },
    },

    faqSection: {
      active: { type: Boolean, default: false },
      bottomImage: { type: String, default: "" },
      title: { type: languageSchema, default: {} },
    },

    testimonialSection: {
      active: { type: Boolean, default: false },
      content: {
        title: { type: languageSchema, default: {} },
        description: { type: languageSchema, default: {} },
      },
    },

    articleNewsBlogSection: {
      active: { type: Boolean, default: false },
      logoImage: { type: String, default: "" },
      content: {
        textAlignWithLogo: { type: languageSchema, default: {} },
        title: { type: languageSchema, default: {} },
      },
    },

    socialImpactSection: {
      active: { type: Boolean, default: false },
      logoImage: { type: String, default: "" },
      content: {
        textAlignWithLogo: { type: languageSchema, default: {} },
        title: { type: languageSchema, default: {} },
      },
    },

    gallerySection: {
      active: { type: Boolean, default: false },
      logoImage: { type: String, default: "" },
      content: {
        textAlignWithLogo: { type: languageSchema, default: {} },
      },
    },
  },
  {
    timestamps: true,
  }
);

const MonthlyEventConfigModel =
  mongoose.models.MonthlyEventConfigModel ||
  mongoose.model(
    "MonthlyPageConfigModel",
    monthlyEventConfigSchema,
    "monthly_event_configs"
  );

module.exports = { MonthlyEventConfigModel };
