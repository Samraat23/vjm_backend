const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

const poojaMainItemsSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid Main Items Name"],
    },
    subType: {
      type: String,
      required: [true, "Please Select a Valid Sub Type Value Yes/No"],
      enum: ["yes", "no"],
    },
    price: {
      type: Number,
    },
    content: {
      title: languageSchema,
      shortDescription: languageSchema,
      description: languageSchema,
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

const poojaSubItemsSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid Main Items Name"],
    },
    mainItems: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PoojaMainItemsModel",
      },
    ],
    price: {
      type: Number,
      default: 0,
    },
    content: {
      title: languageSchema,
      shortDescription: languageSchema,
      description: languageSchema,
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

const PoojaMainItemsModel =
  mongoose.models.PoojaMainItemsModel ||
  mongoose.model(
    "PoojaMainItemsModel",
    poojaMainItemsSchema,
    "pooja_main_items"
  );
const PoojaSubItemsModel =
  mongoose.models.PoojaSubItemsModel ||
  mongoose.model("PoojaSubItemsModel", poojaSubItemsSchema, "pooja_sub_items");

module.exports = { PoojaMainItemsModel, PoojaSubItemsModel };
