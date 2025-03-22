const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const jeevanSanchetnaSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid Name for Jeean Sanchetna"],
    },
    active: {
      type: Boolean,
      default: false,
    },
    mrp: {
      type: Number,
      required: [
        true,
        "Please Provide the Javeen Sanchetna Maximum Relail Price",
      ],
    },
    selling_price: {
      type: Number,
      required: [true, "Please Provide the Javeen Sanchetna Selling Price"],
    },
    thumbnail_image: {
      type: String,
    },
    web: {
      active: {
        type: Boolean,
        default: false,
      },
      title: languageSchema,
      shortDescription: languageSchema,
      description: languageSchema,
      button_text: languageSchema,
    },
    app: {
      active: {
        type: Boolean,
        default: false,
      },
      title: languageSchema,
      shortDescription: languageSchema,
      description: languageSchema,
      button_text: languageSchema,
    },
  },
  {
    timestamps: true,
  }
);

const JeevanSanchetnaModel =
  mongoose.models.JeevanSanchetnaModel ||
  mongoose.model(
    "JeevanSanchetnaModel",
    jeevanSanchetnaSchema,
    "jeevan_sanchetna_lists"
  );
module.exports = JeevanSanchetnaModel;
