const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");



const upcomingProgramSchema = new mongoose.Schema({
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
    dateTime:{
        type:String,
    },
    program:{
        title:languageSchema,
        location:languageSchema,
        date:languageSchema,
        time:languageSchema,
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

const UpcomingProgram =
  mongoose.models.UpcomingProgram ||
  mongoose.model("upcomingProgram", upcomingProgramSchema, "upcoming_program_lists");

module.exports = { UpcomingProgram };

