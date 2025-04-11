const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");



const introScreenModel = new mongoose.Schema({
    title: languageSchema,
    description: languageSchema,
    image:{
        type:String,
    },
    sequence: {
        type: Number,
        default:0
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const IntroScreenModel =
  mongoose.models.IntroScreenModel ||
  mongoose.model("IntroScreenModel", introScreenModel, "intro_screen");

module.exports = { IntroScreenModel };

