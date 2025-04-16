const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema")

const forgotSchema = new mongoose.Schema({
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

const ForgotModel = mongoose.models.ForgotModel || mongoose.model("ForgotModel", forgotSchema, "forgot_configs");
module.exports = ForgotModel;