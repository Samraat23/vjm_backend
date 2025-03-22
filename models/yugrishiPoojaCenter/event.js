const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please Provide a Valid Event Title Name"],
      index: true,
    },
    sequence: {
      type: Number,
    },
    dateTime: {
      type: Date,
      required: [
        true,
        "Please Select the Date and Time Value of the Yugrishi Pooja Event",
      ],
    },
    pooja: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PoojaListModel",
    },
    desk_banner_image: {
      type: String,
    },
    mob_banner_image: {
      type: String,
    },
    thumbnail_image: {
      type: String,
    },
    content: {
      title: languageSchema,
      shortDescription: languageSchema,
      description: languageSchema,
      location: languageSchema,
    },
    active: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

//Creating Index for the Better Performance Optimization
eventSchema.index({ title: 1 });
eventSchema.index({ active: 1 });

const PoojaEventModel =
  mongoose.models.PoojaEventModel ||
  mongoose.model("PoojaEventModel", eventSchema, "pooja_events");
module.exports = PoojaEventModel;
