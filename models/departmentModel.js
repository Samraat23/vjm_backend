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
    contentPermissions: {
      app: { type: Boolean, default: false },
      web: { type: Boolean, default: false },
      seo: { type: Boolean, default: false },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employees",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employees",
    },
  },
  {
    timestamps: true,
  }
);

const Department =
  mongoose.models.departments || mongoose.model("departments", departmentSchema);
module.exports = Department;
