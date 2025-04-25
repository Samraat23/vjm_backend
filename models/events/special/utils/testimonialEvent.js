const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const testimonialSpecialEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    link: {
      type: String,
    },
    sequence: {
      type: Number,
      default: 0,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SpecialEvent",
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

const TestimonialSpecialEventModel =
  mongoose.models.TestimonialSpecialEventModel ||
  mongoose.model(
    "TestimonialSpecialEventModel",
    testimonialSpecialEventSchema,
    "special_event_testimonial"
  );

module.exports = { TestimonialSpecialEventModel };
