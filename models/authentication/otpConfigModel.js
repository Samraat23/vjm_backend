const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema")

const otpSchema = new mongoose.Schema({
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

const OTPModel = mongoose.models.OTPModel || mongoose.model("OTPModel", otpSchema, "otp_configs");
module.exports = OTPModel;