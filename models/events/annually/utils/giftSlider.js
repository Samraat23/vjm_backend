const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");



const giftSliderEventSchema = new mongoose.Schema({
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
        ref: "AnnuallyEvent"
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const giftSliderEventModel =
  mongoose.models.giftSliderEventModel ||
  mongoose.model("giftSliderEventModel", giftSliderEventSchema, "gift_slider_annually_events_lists");

module.exports = { giftSliderEventModel };

