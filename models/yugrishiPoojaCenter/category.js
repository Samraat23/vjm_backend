const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

const poojaCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid Yugrishi Pooja Category Name"],
      index: true,
    },
    sequence: {
      type: Number,
    },
    tags: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "tags",
      },
    ],
    type: {
      type: String,
      enum: ["reference", "occasion"],
      required: [true, "Please Select a Valid Category Type"],
    },
    web: {
      title: languageSchema,
      shortDescription: languageSchema,
      description: languageSchema,
      active: {
        type: Boolean,
        default: false,
      },
    },
    app: {
      title: languageSchema,
      shortDescription: languageSchema,
      description: languageSchema,
      active: {
        type: Boolean,
        default: false,
      },
    },
    active: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

//Create Indexing for Better Performance Optimization
poojaCategorySchema.index({ name: 1 });
poojaCategorySchema.index({ active: 1 });

const PoojaCategoryModel =
  mongoose.models.poojacategories ||
  mongoose.model("PoojaCategoryModel", poojaCategorySchema, "pooja_categories");
module.exports = PoojaCategoryModel;
