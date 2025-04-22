const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const testimonialAnnuallyEventSchema = new mongoose.Schema(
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
      ref: "AnnuallyEvent",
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

const TestimonialAnnuallyEventModel =
  mongoose.models.TestimonialAnnuallyEventModel ||
  mongoose.model(
    "TestimonialAnnuallyEventModel",
    testimonialAnnuallyEventSchema,
    "annually_event_testimonial"
  );

module.exports = { TestimonialAnnuallyEventModel };
