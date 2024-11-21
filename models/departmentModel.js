const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Enter the Department Name"],
    },
    active: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employees",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employees",
    },
    permissions: {
      add: { type: Boolean, default: false },
      update: { type: Boolean, default: false },
      download: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      view: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

const Department =
  mongoose.model.departments || mongoose.model("departments", departmentSchema);
module.exports = Department;
