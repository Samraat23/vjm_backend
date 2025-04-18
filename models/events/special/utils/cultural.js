const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");

const culturalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    sequence: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: false,
    },
    culturalImage:{
      type:String
    },
    content: {
      title:languageSchema,
      fullDescription:languageSchema,
      shortDescription:languageSchema,
      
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

const SpecialCulturalModel =
  mongoose.models.SpecialCulturalModel ||
  mongoose.model(
    "SpecialCulturalModel",
    culturalSchema,
    "special_cultural_event_list"
  );

module.exports = { SpecialCulturalModel };
