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
    featuredStoriesId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "featuredstories",
    },
  },
  {
    timestamps: true,
  }
);

const ContactForm =
  mongoose.models.JoinForm ||
  mongoose.model("JoinForm", contactForm, "join_form");

module.exports = { ContactForm };
