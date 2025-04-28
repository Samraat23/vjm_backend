const mongoose = require("mongoose");

const customEventConfigSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "CustomEventModel",
    },
    headerType: {
      type: String,
      enum: ["common", "self"],
      default: "common",
    },
  },
  {
    timestamps: true,
  }
);

const CustomEventConfigModel =
  mongoose.models.CustomEventConfigModel ||
  mongoose.model(
    "CustomPageConfigModel",
    customEventConfigSchema,
    "custom_event_configs"
  );

module.exports = { CustomEventConfigModel };
