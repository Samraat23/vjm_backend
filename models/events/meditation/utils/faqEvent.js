const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");


const faqMeditationEventSchema = new mongoose.Schema({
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
        ref: "MeditationEvent"
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const FAQMeditationEventModel =
  mongoose.models.FAQMeditationEventModel ||
  mongoose.model("FAQMeditationEventModel", faqMeditationEventSchema, "faq_meditation_event_lists");

module.exports = { FAQMeditationEventModel };



