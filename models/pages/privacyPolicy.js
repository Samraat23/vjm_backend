const mongoose = require("mongoose")
const { languageSchema } = require("../../utils/schema");

const privacyPolicysSchema = new mongoose.Schema(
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

const PrivacyPolicys = 
    mongoose.models.privacyPolicys ||
    mongoose.model("privacyPolicys", privacyPolicysSchema);
module.exports = PrivacyPolicys;