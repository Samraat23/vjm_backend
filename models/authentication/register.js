const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema")

const registerSchema = new mongoose.Schema({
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

const RegisterModel = mongoose.models.RegisterModel || mongoose.model("RegisterModel", registerSchema ,"register_configs");
module.exports = RegisterModel;