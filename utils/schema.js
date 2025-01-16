const mongoose = require("mongoose");

const languageSchema = {
  en: { type: String, required: false },
  hi: { type: String, required: false },
};

module.exports = { languageSchema };
