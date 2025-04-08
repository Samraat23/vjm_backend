const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");


const faqSchema = new mongoose.Schema({
    name: {
        type: String,
        require:[true,"Name field is required"]
        
    },
    sequence: {
        type: Number,
        default:0
    },
    content:{
        question:languageSchema,
        answer:languageSchema,
    },
   
     eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AnnuallyEvent"
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const FAQModel =
  mongoose.models.FAQModel ||
  mongoose.model("FAQModel", faqSchema, "faq_anunually_lists");

module.exports = { FAQModel };



