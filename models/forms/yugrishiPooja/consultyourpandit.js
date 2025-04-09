const mongoose = require("mongoose");

const consultPanditForm = new mongoose.Schema(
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
    yugrishiPoojaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PoojaEventModel",
    },
  },
  {
    timestamps: true,
  }
);

const ContactForm =
  mongoose.models.ConsultPanditForm ||
  mongoose.model("ConsultPanditForm", consultPanditForm, "consult_pandit_form");

module.exports = { ContactForm };
