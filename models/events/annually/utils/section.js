const mongoose = require("mongoose");

const annualSectionSchema = new mongoose.Schema({

    
}, { timestamps: true });

const AnnualSectionModel =
  mongoose.models.AnnualSectionModel ||
  mongoose.model(
    "AnnualSectionModel",
    annualSectionSchema,
    "annual_section_list"
  );

module.exports = AnnualSectionModel;
