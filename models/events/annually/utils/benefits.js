const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");



const benefitesSliderEventSchema = new mongoose.Schema({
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
        ref: "AnnuallyEvent"
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const BenefitsSliderEventModel =
  mongoose.models.BenefitsSliderEventModel ||
  mongoose.model("BenefitsSliderEventModel", benefitesSliderEventSchema, "benefites_slider_annually_events_lists");

module.exports = { BenefitsSliderEventModel };

