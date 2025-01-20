const mongoose = require("mongoose");

const departmentPermissionSchema = new mongoose.Schema(
  {
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Please Provided a Valid Department ID"],
      ref: "departments",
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

const DepartmentPermission =
  mongoose.models.departmentpermissions ||
  mongoose.model("departmentpermissions", departmentPermissionSchema);
module.exports = DepartmentPermission;
