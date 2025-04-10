const mongoose = require("mongoose");

const onlinePoojaForm = new mongoose.Schema(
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
    occasion:{
        type:String,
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
  mongoose.models.OnlinePooja ||
  mongoose.model("OnlinePooja", onlinePoojaForm, "online_pooja");

module.exports = { ContactForm };
