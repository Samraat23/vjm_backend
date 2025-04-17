const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema")

const resetSchema = new mongoose.Schema({
    metaTitle: {
        type: String,
    },
    metaDescription: {
        type: String,
    },
    metaKeyword: {
        type: String,
    },
    customCode:{
        type:String
      },
      seoImage:{
        type:String
      },
    logoImage:{
        type:String,
    },
    web: {
        title: languageSchema,
        description: languageSchema,
    },
    app: {
        title: languageSchema,
        description: languageSchema,
    },
}, {
    timestamps: true,
});

const ResetModel = mongoose.models.ResetModel || mongoose.model("ResetModel", resetSchema, "reset_configs");
module.exports = ResetModel;