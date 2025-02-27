const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

const sliderActivitySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please Provide a Valid Yugrishi Pooja Slider Category Name']
    },
    title: languageSchema,
    activity_img: {
        type: String,
    },
    active: {
        type: Boolean,
        default: false,
    }
    
}, {
    timestamps: true
})


const sliderActivityModel = mongoose.models.sliderActivity || mongoose.model("sliderActivity", sliderActivitySchema);
module.exports = sliderActivityModel;



const sliderIconSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please Provide a Valid Yugrishi Pooja Slider Category Name']
    },
    title: languageSchema,
    icon_img: {
        type: String,
    },
    active: {
        type: Boolean,
        default: false,
    }
    
}, {
    timestamps: true
})

const sliderIconModel = mongoose.models.sliderIcon || mongoose.model("sliderIcon", sliderIconSchema);
module.exports = sliderIconModel; 