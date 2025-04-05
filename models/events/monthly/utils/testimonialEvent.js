const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");



const testimonialEventSchema = new mongoose.Schema({
    name: {
        type: String,
        require:[true,"Name field is required"]
       },
    link:{
        type:String,
    },
    sequence: {
        type: Number,
        default:0
    },
    content:{
        testifier:languageSchema,
        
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

const TestimonialEventModel =
  mongoose.models.TestimonialEventModel ||
  mongoose.model("TestimonialEventModel", testimonialEventSchema, "testimonial_event_lists");

module.exports = { TestimonialEventModel };

