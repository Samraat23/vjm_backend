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
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Module =
  mongoose.model.modules || mongoose.model("modules", moduleSchema);
module.exports = Module;
