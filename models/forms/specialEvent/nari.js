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
    competition: {
      type: String,
    },
    section:{
        type:String
    },
    specialEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SpecialEvent",
    },
  },
  {
    timestamps: true,
  }
);

const ContactForm =
  mongoose.models.RegisterFormNari ||
  mongoose.model("RegisterFormNari", contactForm, "register_form_nari");

module.exports = { ContactForm };
