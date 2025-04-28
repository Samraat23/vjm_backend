const mongoose = require("mongoose");

const galleryCustomEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    type: {
      type: String,
      enum: ["video", "image"],
      required: true,
    },
    value: {
      type: String,
      required: true,
    },
    sequence: {
      type: Number,
      default: 0,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CustomEventModel",
    },
    active: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const GalleryCustomEventModel =
  mongoose.models.GalleryCustomEventModel ||
  mongoose.model(
    "GalleryCustomEventModel",
    galleryCustomEventSchema,
    "gallery_custom_event_list"
  );

module.exports = { GalleryCustomEventModel };
