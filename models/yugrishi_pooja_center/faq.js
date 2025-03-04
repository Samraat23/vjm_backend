const mongoose = require("mongoose");

const yugrishiPoojaFAQSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            require: [true, "Please Provide a Valid Name"]
        },
        sequence: {
            type: Number,
        },
        web: {
            question: {
                en: String,
                hi: String
            },
            answer: {
                en: String,
                hi: String,
            },
            active: {
                type: Boolean,
                default: false,
            },
        },
        app:{
            question:{
                en:String,
                hi:String
            },
            answer:{
                en:String,
                hi:String,
            },
            active: {
                type: Boolean,
                default: false,
            },
        },
        active: {
            type: Boolean,
            default: false,
        },
    }
)

const YugrishiPoojaFAQ = mongoose.models.poojafaqs || mongoose.model("poojafaqs", yugrishiPoojaFAQSchema);
module.exports = YugrishiPoojaFAQ;
