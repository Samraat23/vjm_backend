const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const overviewListItemSchema = new mongoose.Schema(
  {
    title: languageSchema,
    description: languageSchema,
  },
  { _id: false }
);

const extraDetailItemSchema = new mongoose.Schema(
  {
    logoImage: { type: String },
    title: languageSchema,
    description: languageSchema,
  },
  { _id: false }
);

const designCommonHeaderSection = new mongoose.Schema(
  {
    active: { type: Boolean, default: false },
    bottomImage: { type: String },
    title: languageSchema,
    shortDescription: languageSchema,
  },
  { _id: false }
);

const backgroundSectionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["image", "color"], default: "image" },
    value: { type: String },
    scrollCSSId: String,
    overlayColorActive: Boolean,
    overlayColor: String,
  },
  { _id: false }
);

const featuredImageSectionSchema = new mongoose.Schema(
  {
    featuredImage: { type: String },
    imageAlignment: { type: String, enum: ["left", "right"], default: "left" },
    buttonActive: Boolean,
    buttonLink: String,
    buttonAlignment: {
      type: String,
      enum: ["left", "right", "center"],
      default: "left",
    },
    buttonLabelColor: {
      type: String,
      default: "#000000",
    },
    buttonBgColor: {
      type: String,
      default: "#000000",
    },
    buttonLogoImage: { type: String },
    buttonLabel: languageSchema,
  },
  { _id: false }
);

const overviewSectionSchema = new mongoose.Schema(
  {
    buttonActive: Boolean,
    buttonLink: String,
    buttonAlignment: {
      type: String,
      enum: ["left", "right", "center"],
      default: "left",
    },
    buttonLabelColor: String,
    buttonBgColor: {
      type: String,
      default: "#000000",
    },
    buttonLogoImage: { type: String },
    title: languageSchema,
    description: languageSchema,
    buttonLabel: languageSchema,
  },
  { _id: false }
);

const extraDetailListSectionSchema = new mongoose.Schema(
  {
    active: { type: Boolean, default: false },
    title: languageSchema,
    description: languageSchema,
    extraDetails: [extraDetailItemSchema],
  },
  { _id: false }
);

const design1Schema = new mongoose.Schema(
  {
    headerSection: designCommonHeaderSection,
    backgroundSection: backgroundSectionSchema,
    featuredImageSection: featuredImageSectionSchema,
    overviewListSection: [overviewListItemSchema],
  },
  { _id: false }
);

const design2Schema = new mongoose.Schema(
  {
    headerSection: designCommonHeaderSection,
    backgroundSection: backgroundSectionSchema,
    featuredImageSection: {
      featuredImage: { type: String },
      imageAlignment: {
        type: String,
        enum: ["left", "right"],
        default: "left",
      },
    },
    overviewSection: overviewSectionSchema,
  },
  { _id: false }
);

const design3Schema = new mongoose.Schema(
  {
    headerSection: designCommonHeaderSection,
    backgroundSection: backgroundSectionSchema,
    overviewSection: overviewSectionSchema,
    extraDetailListSection: {
      active: { type: Boolean, default: false },
      extraDetails: [extraDetailItemSchema],
    },
  },
  { _id: false }
);

const overviewCustomEventSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "CustomEventModel" },
    designState: {
      design1: { type: Boolean, default: false },
      design2: { type: Boolean, default: false },
      design3: { type: Boolean, default: false },
    },
    design1: design1Schema,
    design2: design2Schema,
    design3: design3Schema,
  },
  { timestamps: true }
);

const OverviewCustomEventModel =
  mongoose.models.OverviewCustomEventModel ||
  mongoose.model(
    "OverviewCustomEventModel",
    overviewCustomEventSchema,
    "overview_custom_event_list"
  );

module.exports = { OverviewCustomEventModel };
