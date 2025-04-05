const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");


const headerEventSchema = new mongoose.Schema({
    name: {
        type: String,
        require:[true,"Name field is required"]
        
    },
    headerImage:{
        type:String,
    },
    sequence: {
        type: Number,
        default:0
    },
    title: languageSchema,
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

const headerEventModel =
  mongoose.models.headerEventModel ||
  mongoose.model("headerEventModel", headerEventSchema, "header_events_lists");

module.exports = { headerEventModel };

