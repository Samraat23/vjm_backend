const mongoose = require("mongoose");

const moduleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please Enter the Module Name"],
  },
  defaultPermissions: {
    add: { type: Boolean, default: false },
    update: { type: Boolean, default: false },
    download: { type: Boolean, default: false },
    delete: { type: Boolean, default: false },
    view: { type: Boolean, default: true },
  },
  status: {
    type: Boolean,
    default: false,
  }
});

const Module =
  mongoose.model.modules || mongoose.model("modules", moduleSchema);
module.exports = Module;
