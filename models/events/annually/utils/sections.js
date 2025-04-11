const mongoose = require("mongoose");

const EventSectionSchema = new mongoose.Schema({
  eventId: { type: String },

  designState: {
    design1: { type: Boolean, default: false },
    design2: { type: Boolean, default: false },
    design3: { type: Boolean, default: false },
    design4: { type: Boolean, default: false },
  },
  design1: {
    backgroundSection: {
      type: {
        type: String, // should be 'color'
        enum: ["color"],
      },
      value: mongoose.Schema.Types.Mixed, // can be File or String
      sequence: Number,
      scrollCSSId: String,
    },
    headerSection: {
      active: Boolean,
      leftImage: mongoose.Schema.Types.Mixed,
      rightImage: mongoose.Schema.Types.Mixed,
      title: {
        en: String,
        hi: String,
      },
      shortDescription: {
        en: String,
        hi: String,
      },
    },
    featuredImageSection: {
      featuredImage: mongoose.Schema.Types.Mixed,
      imageAlignment: {
        type: String,
        enum: ["left", "right"],
      },
    },
    detailSection: {
      title: {
        en: String,
        hi: String,
      },
      description: {
        en: String,
        hi: String,
      },
      buttonActive: Boolean,
      buttonLink: String,
      buttonAlignment: {
        type: String,
        enum: ["left", "right", "center"],
      },
      buttonLabelColor: String,
      buttonBgColor: String,
      buttonLogoImage: mongoose.Schema.Types.Mixed,
      buttonLabel: {
        en: String,
        hi: String,
      },
    },
  },

  design2: {
    backgroundSection: {
      sequence: Number,
      backgroundImage: String,
    },
    detailSection: {
      detailAlignment: {
        type: String,
        enum: ["left", "right", "bottom", "top"],
      },
      title: {
        en: String,
        hi: String,
      },
      shortDescription: {
        en: String,
        hi: String,
      },
      buttonActive: Boolean,
      buttonLink: String,
      buttonAlignment: {
        type: String,
        enum: ["left", "right", "center"],
      },
      buttonLabelColor: String,
      buttonBgColor: String,
      buttonLogoImage: mongoose.Schema.Types.Mixed,
      buttonLabel: {
        en: String,
        hi: String,
      },
    },
  },

  design3: {
    backgroundSection: {
      backgroundImage: String,
      sequence: Number,
    },
    detailSection: {
      titleAlignment: {
        type: String,
        enum: ["left", "right"],
      },
      title: {
        en: String,
        hi: String,
      },
      shortDescription: {
        en: String,
        hi: String,
      },
    },
    logoSection: [
      {
        logoTitle: {
          en: String,
          hi: String,
        },
        logoImage: String,
      },
    ],
  },

  design4: {
    backgroundSection: {
      type: {
        type: String,
        enum: ["color"],
      },
      value: String,
      sequence: Number,
      scrollCSSId: String,
    },
    featuredImageSection: {
      featuredImage: mongoose.Schema.Types.Mixed,
      imageAlignment: {
        type: String,
        enum: ["left", "right"],
      },
    },
    detailSection: {
      title: {
        en: String,
        hi: String,
      },
      description: {
        en: String,
        hi: String,
      },
      buttonActive: Boolean,
      buttonLink: String,
      buttonAlignment: {
        type: String,
        enum: ["left", "right", "center"],
      },
      buttonLabelColor: String,
      buttonBgColor: String,
      buttonLogoImage: mongoose.Schema.Types.Mixed,
      buttonLabel: {
        en: String,
        hi: String,
      },
    },
  },
});

const EventSectionModel =
  mongoose.models.EventSectionModel ||
  mongoose.model(
    "EventSectionModel",
    EventSectionSchema,
    "annually_section_events_lists"
  );

module.exports = { EventSectionModel };
