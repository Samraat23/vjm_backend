const mongoose = require("mongoose");

const languageSchema = new mongoose.Schema(
  {
    en: String,
    hi: String,
  },
  { _id: false }
);

module.exports = { languageSchema };
