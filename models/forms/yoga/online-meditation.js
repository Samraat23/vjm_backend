const mongoose = require("mongoose");

const contactForm = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "firstName field is required"],
    },
    lastName: {
        type: String,
        required: [true, "lastName field is required"],
        },
    email: {
      type: String,
      required: [true, "Email field is required"],
    },
    phoneNumber: {
      type: String,
      required: [true, "Phone number is required"],
    },
    country:{
        type:String,
        required:[true,"Country is required"]
    },
    yogaEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "",
    },
  },
  {
    timestamps: true,
  }
);

const ContactForm =
  mongoose.models.RegisterFormYoga ||
  mongoose.model("RegisterFormYoga", contactForm, "register_form_yoga");

module.exports = { ContactForm };
