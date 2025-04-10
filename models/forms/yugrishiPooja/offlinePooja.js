const mongoose = require("mongoose");

const offlinePoojaForm = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "fullName field is required"],
    },
    email: {
      type: String,
      required: [true, "Email field is required"],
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
  mongoose.models.OfflinePooja ||
  mongoose.model("OfflinePooja", offlinePoojaForm, "offline_pooja");

module.exports = { ContactForm };
