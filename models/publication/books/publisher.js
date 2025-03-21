const mongoose = require("mongoose");

const publisherSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid Publisher Name"],
    },
    slug: {
      type: String,
      required: [true, "Please Provide a Valid Publisher Slug"],
    },
    title: {
      en: {
        type: String,
      },
      hi: {
        type: String,
      },
    },
    active: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Publishers =
  mongoose.models.Publishers ||
  mongoose.model("Publishers", publisherSchema, "publishers");
module.exports = Publishers;
