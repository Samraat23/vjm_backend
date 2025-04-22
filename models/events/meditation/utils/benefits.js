const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");



const meditationBenefitesSliderEventSchema = new mongoose.Schema({
    name: {
        type: String,
        require:[true,"Name field is required"]   
    },
    logoImage:{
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

const MeditationBenefitsSliderEventModel =
  mongoose.models.MeditationBenefitsSliderEventModel ||
  mongoose.model("MeditationBenefitsSliderEventModel", meditationBenefitesSliderEventSchema, "benefites_slider_meditation_events_lists");

module.exports = { MeditationBenefitsSliderEventModel };

