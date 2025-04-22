const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const testimonialMeditationEventSchema = new mongoose.Schema(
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
      ref: "MeditationEvent",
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

const TestimonialMeditationEventModel =
  mongoose.models.TestimonialMeditationEventModel ||
  mongoose.model(
    "TestimonialMeditationEventModel",
    testimonialMeditationEventSchema,
    "meditation_event_testimonial"
  );

module.exports = { TestimonialMeditationEventModel };
