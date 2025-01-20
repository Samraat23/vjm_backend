const mongoose = require("mongoose");

const employeePermissionSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Please Provide a Valid Employee ID"],
      ref: "employees",
    },
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Please Provide a Valid Module ID"],
      ref: "modules",
    },
    permission: {
      view: {
        type: Boolean,
        default: true,
      },
      add: {
        type: Boolean,
        default: false,
      },
      edit: {
        type: Boolean,
        default: false,
      },
      delete: {
        type: Boolean,
        default: false,
      },
      download: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

const EmployeePermission =
  mongoose.models.employeepermissions ||
  mongoose.model("employeepermission", employeePermissionSchema);

module.exports = EmployeePermission;
