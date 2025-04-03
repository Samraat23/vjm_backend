const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");


const calenderSchema = new mongoose.Schema({
    name: {
        type: String,
        require:[true,"Name field is required"]
        
    },
    startDateTime:{
        type:Date,
        required:true,
    },
    endDateTime:{
        type:Date,
        required:true,
    },
    content:{
        title:languageSchema,
        shortDescription:languageSchema,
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

const CalenderModel =
  mongoose.models.CalenderModel ||
  mongoose.model("CalenderModel", calenderSchema, "calender_events_lists");

module.exports = { CalenderModel };



