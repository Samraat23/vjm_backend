const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

const sliderActivitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [
        true,
        "Please Provide a Valid Yugrishi Pooja Slider Category Name",
      ],
    },
    sequence: {
      type: Number,
    },
    title: languageSchema,
    activity_image: {
      type: String,
    },
    active: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const sliderIconSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [
        true,
        "Please Provide a Valid Yugrishi Pooja Slider Category Name",
      ],
    },
    sequence: {
      type: Number,
    },
    title: languageSchema,
    icon_image: {
      type: String,
    },
    active: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const heroSliderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [
        true,
        "Please Provide a Valid Yugrishi Pooja Slider Category Name",
      ],
    },
    sequence: {
      type: Number,
    },
    title: languageSchema,
    banner_image: {
      type: String,
    },
    active: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = {
  SliderActivityModel:
    mongoose.models.SliderActivityModel ||
    mongoose.model(
      "SliderActivityModel",
      sliderActivitySchema,
      "pooja_activity_sliders"
    ),
  SliderIconModel:
    mongoose.models.SliderIconModel ||
    mongoose.model("SliderIconModel", sliderIconSchema, "pooja_icon_sliders"),
  HeroSlider:
    mongoose.models.HeroSlider ||
    mongoose.model("HeroSlider", heroSliderSchema, "pooja_hero_sliders"),
};
