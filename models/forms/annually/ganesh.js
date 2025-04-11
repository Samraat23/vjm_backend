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
    annuallyEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AnnuallyEvent",
    },
  },
  {
    timestamps: true,
  }
);

const ContactForm =
  mongoose.models.RegisterFormGanesh ||
  mongoose.model("RegisterFormGanesh", contactForm, "register_form_ganesh");

module.exports = { ContactForm };
