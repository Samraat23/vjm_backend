const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid Tag Name"],
    },
    slug: {
      type: String,
      required: [true, "Please Provide a Valid Tag Slug"],
    },
    title: {
      en: {
        type: String,
      },
      hi: {
        type: String,
      }
    },
    active: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Tags = mongoose.models.tags || mongoose.model("tags", tagSchema);
module.exports = Tags;
