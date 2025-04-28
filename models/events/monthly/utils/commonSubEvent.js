const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const commonSubEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    sequence: {
      type: Number,
      default: 0,
    },
    thumbnailImage: {
      type: String,
    },
    link: {
      type: String,
    },
    content: {
      title: languageSchema,
      shortDescription: languageSchema,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MonthlyEvent",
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

const commonSubEventModel =
  mongoose.models.commonSubEventModel ||
  mongoose.model(
    "commonSubEventModel",
    commonSubEventSchema,
    "common_sub_event_list"
  );

module.exports = { commonSubEventModel };
