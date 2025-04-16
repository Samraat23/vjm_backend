const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema")

const loginSchema = new mongoose.Schema({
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

const LoginModel = mongoose.models.LoginModel || mongoose.model("LoginModel", loginSchema, "login_configs");
module.exports = LoginModel;