const { Timestamp } = require("mongodb");
const mongoose = require("mongoose");

const moduleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Enter the Module Name"],
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Module =
  mongoose.models.modules || mongoose.model("modules", moduleSchema);
module.exports = Module;
