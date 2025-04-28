const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const testimonialCustomEventSchema = new mongoose.Schema(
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

const TestimonialCustomEventModel =
  mongoose.models.TestimonialCustomEventModel ||
  mongoose.model(
    "TestimonialCustomEventModel",
    testimonialCustomEventSchema,
    "testimonial_custom_event_list"
  );

module.exports = { TestimonialCustomEventModel };
