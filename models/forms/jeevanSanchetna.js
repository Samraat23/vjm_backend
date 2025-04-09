const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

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
    message: {
      type: String,
    },
    jeevanSanchetnaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JeevanSanchetnaModel",
    },
  },
  {
    timestamps: true,
  }
);

const ContactForm =
  mongoose.models.ContactForm ||
  mongoose.model("ContactForm", contactForm, "contact_form");

module.exports = { ContactForm };
