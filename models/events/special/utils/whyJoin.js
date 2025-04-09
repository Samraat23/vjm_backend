const mongoose = require("mongoose");

const whyJoinSchema = new mongoose.Schema({
    name: {
        type: String,
        require: [true, "Name field is required"]
    },
    type: {
        type: String,
        enum: ["video", "image"],
        required: true,
    },
    value: {
        type: String,
        required: true,
    },
    description: {
        en:String,
        hi:String,
    },
    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "SpecialEvent"
    },
    buttionStatus:{
        type:Boolean,
        default: false
    },
    buttionTitle:{
        en:String,
        hi:String
    },
    buttonColor:{
        type:String,
        default:"#000000"
    },
    buttonText:{
        type:String,
        default:"#ffffff"
    },
}, {
    timestamps: true
})

const SpecialWhyJoinModel =
    mongoose.models.SpecialWhyJoinModel ||
    mongoose.model("SpecialWhyJoinModel", whyJoinSchema, "why_join_event_list");

module.exports = { SpecialWhyJoinModel };

