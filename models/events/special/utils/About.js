const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");

const aboutEventSchema = new mongoose.Schema(
  {
    name:{
      type: String,
      required: true,
    },
    sequence: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
    title: languageSchema,
    subTitle: languageSchema,
    description: languageSchema,
    quotes: languageSchema,
    sideImage: {
      type: String,
    },
    imageAlignment: {
      type: String,
      enum: ['left', 'right', 'center'],
      default: 'right',
    },
    isCenterAligned: {
      type: Boolean,
    },
    position: {
      type: String,
      enum: ['top', 'bottom'],
      default: 'bottom',
    },    
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SpecialEvent",
    },
  },
  {
    timestamps: true,
  }
);

const AboutEventModel =
  mongoose.models.AboutEventModel ||
  mongoose.model("AboutEventModel", aboutEventSchema, "about_events_lists");

module.exports = { AboutEventModel };
