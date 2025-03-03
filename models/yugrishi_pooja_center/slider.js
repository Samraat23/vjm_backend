const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

const sliderActivitySchema = new mongoose.Schema({
    name: {
        type: String,
        // required: [true, 'Please Provide a Valid Yugrishi Pooja Slider Category Name']
    },
    sequence: {
        type: Number
    },
    title: languageSchema,
    activity_image: {
        type: String,
    },
    active: {
        type: Boolean,
        default: false,
    }
    
}, {
    timestamps: true
})

const sliderIconSchema = new mongoose.Schema({
    name: {
        type: String,
        // required: [true, 'Please Provide a Valid Yugrishi Pooja Slider Category Name']
    },
    sequence: {
        type: Number
    },
    title: languageSchema,
    icon_image: {
        type: String,
    },
    active: {
        type: Boolean,
        default: false,
    }
    
}, {
    timestamps: true
})

const heroSliderSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please Provide a Valid Yugrishi Pooja Slider Category Name']
    },
    sequence: {
        type: Number
    },
    title: languageSchema,
    banner_image: {
        type: String,
    },
    active: {
        type: Boolean,
        default: false,
    }
    
}, {
    timestamps: true
})


const SliderActivityModel = mongoose.models.sliderActivity || mongoose.model("sliderActivity", sliderActivitySchema);
module.exports = SliderActivityModel;

const SliderIconModel = mongoose.models.sliderIcon || mongoose.model("sliderIcon", sliderIconSchema);
module.exports = SliderIconModel; 

const HeroSlider = mongoose.models.heroSlider || mongoose.model("heroSlider", heroSliderSchema);
module.exports = HeroSlider; 