const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

const purnimaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please Provide a Valid Purnima Name"],
  },
  active: {
    type: Boolean,
    default: false,
  },
  date: {
    type: Date,
    required: [true, "Please Provide a Valid Date for Purnima List"],
  },
  sequence: {
    type: Number,
  },
  pooja: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PoojaListModel",
  },
  content: {
    title: languageSchema,
    date: languageSchema,
    time: languageSchema,
    vrat: languageSchema,
  },
});

const PoojaPurnimaModel =
  mongoose.models.PoojaPurnimaModel ||
  mongoose.model("PoojaPurnimaModel", purnimaSchema, "pooja_purnima_lists");
module.exports = PoojaPurnimaModel;
