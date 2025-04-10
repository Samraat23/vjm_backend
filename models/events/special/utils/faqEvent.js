const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");


const faqSpecialEventSchema = new mongoose.Schema({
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
        ref: "SpecialEvent"
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const FAQSpecialEventModel =
  mongoose.models.FAQSpecialEventModel ||
  mongoose.model("FAQSpecialEventModel", faqSpecialEventSchema, "faq_special_event_lists");

module.exports = { FAQSpecialEventModel };



