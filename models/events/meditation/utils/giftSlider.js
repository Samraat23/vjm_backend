const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");



const meditationGiftSliderEventSchema = new mongoose.Schema({
    name: {
        type: String,
        require:[true,"Name field is required"]
        
    },
    sliderImage:{
        type:String,
    },
    sequence: {
        type: Number,
        default:0
    },
    content:{
        title: languageSchema,
        description:languageSchema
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

const MeditationgiftSliderEventModel =
  mongoose.models.MeditationgiftSliderEventModel ||
  mongoose.model("MeditationgiftSliderEventModel", meditationGiftSliderEventSchema, "gift_slider_meditation_events_lists");

module.exports = { MeditationgiftSliderEventModel };

