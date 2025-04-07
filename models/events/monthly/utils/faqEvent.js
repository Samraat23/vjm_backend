const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");


const faqEventSchema = new mongoose.Schema({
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
        ref: "MonthlyEvent"
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const FAQEventModel =
  mongoose.models.FAQEventModel ||
  mongoose.model("FAQEventModel", faqEventSchema, "faq_event_lists");

module.exports = { FAQEventModel };



