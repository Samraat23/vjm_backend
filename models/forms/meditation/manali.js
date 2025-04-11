const mongoose = require("mongoose");

const contactForm = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "fullName field is required"],
    },
    email: {
      type: String,
      required: [true, "Email field is required"],
    },
    phoneNumber: {
      type: String,
      required: [true, "Phone number is required"],
    },
    meditationEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MeditationEvent",
    },
  },
  {
    timestamps: true,
  }
);

const ContactForm =
  mongoose.models.RegisterFormManali ||
  mongoose.model("RegisterFormManali", contactForm, "register_form_manali");

module.exports = { ContactForm };
