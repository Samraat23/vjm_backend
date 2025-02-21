const mongoose = require("mongoose")
const { languageSchema } = require("../../utils/schema");

const termConditionsSchema = new mongoose.Schema(
    {
        web:{
            title: languageSchema,
            description: languageSchema,
        },  
        app:{
            title: languageSchema,
            description: languageSchema,
        },  
    }
);

const TermConditions = 
    mongoose.models.termConditions ||
    mongoose.model("termConditions", termConditionsSchema);
module.exports = TermConditions;