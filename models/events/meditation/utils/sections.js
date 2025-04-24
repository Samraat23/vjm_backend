const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

// Reusable Schemas
const designStateSchema = new mongoose.Schema(
  {
    hero1: { type: Boolean, default: false },
    design1: { type: Boolean, default: false },
    design2: { type: Boolean, default: false },
    design3: { type: Boolean, default: false },
    design4: { type: Boolean, default: false },
    design5: { type: Boolean, default: false },
    design6: { type: Boolean, default: false },
    design7: { type: Boolean, default: false },
    design8: { type: Boolean, default: false },
    design9: { type: Boolean, default: false },
    design10: { type: Boolean, default: false },
    design11: { type: Boolean, default: false },
    design12: { type: Boolean, default: false },
    design13: { type: Boolean, default: false },
    design14: { type: Boolean, default: false },
    design15: { type: Boolean, default: false },
    design16: { type: Boolean, default: false },
    design17: { type: Boolean, default: false },
    design18: { type: Boolean, default: false },
    design19: { type: Boolean, default: false },
    design20: { type: Boolean, default: false },
    design21: { type: Boolean, default: false },
    design22: { type: Boolean, default: false },
    design23: { type: Boolean, default: false },
    design24: { type: Boolean, default: false },
    design25: { type: Boolean, default: false },
    design26: { type: Boolean, default: false },
    design27: { type: Boolean, default: false },
    design28: { type: Boolean, default: false },
    design29: { type: Boolean, default: false },
    design30: { type: Boolean, default: false },
    design31: { type: Boolean, default: false },
    design32: { type: Boolean, default: false },
    design33: { type: Boolean, default: false },
    design34: { type: Boolean, default: false },
    design35: { type: Boolean, default: false },
    design36: { type: Boolean, default: false },
    design37: { type: Boolean, default: false },
    design38: { type: Boolean, default: false },
    design39: { type: Boolean, default: false },
    heading1: { type: Boolean, default: false },
    heading2: { type: Boolean, default: false },
    heading3: { type: Boolean, default: false },
    heading4: { type: Boolean, default: false },
    heading5: { type: Boolean, default: false },
    faq1: { type: Boolean, default: false },
    faq2: { type: Boolean, default: false },
    faq3: { type: Boolean, default: false },
    donation: { type: Boolean, default: false },
    overview: { type: Boolean, default: false },
  },
  { _id: false }
);

const backgroundSectionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["image", "color"], default: "image" },
    value: { type: String },
  },
  { _id: false }
);

const featuredImageSchema = new mongoose.Schema(
  {
    featuredImage: { type: String },
    imageAlignment: { type: String, enum: ["left", "right"], default: "left" },
  },
  { _id: false }
);

const featuredDataSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["image", "video"],
      default: "image",
    },
    value: String,
    alignment: {
      type: String,
      enum: ["left", "right"],
      default: "left",
    },
  },
  { _id: false }
);

const buttonConfigSchema = new mongoose.Schema(
  {
    buttonActive: { type: Boolean, default: false },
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

// Button Config Without Button LogoImage
const buttonConfigWithoutLogoSchema = new mongoose.Schema(
  {
    buttonActive: { type: Boolean, default: false },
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
    buttonLabel: languageSchema,
  },
  { _id: false }
);

const cardDetailSchema = new mongoose.Schema(
  {
    title: languageSchema,
    description: languageSchema,
    cardImage: String,
  },
  { _id: false }
);

const cardDetailWithoutDescSchema = new mongoose.Schema(
  {
    title: languageSchema,
    cardImage: String,
  },
  { _id: false }
);

const cardDetailWithLocationSchema = new mongoose.Schema(
  {
    title: languageSchema,
    location: languageSchema,
    cardImage: String,
  },
  { _id: false }
);

const cardWithTitleDescSchema = new mongoose.Schema(
  {
    title: languageSchema,
    description: languageSchema,
  },
  { _id: false }
);

const headerSectionSchema = new mongoose.Schema(
  {
    active: { type: Boolean, default: false },
    leftImage: String,
    rightImage: String,
    bottomImage: String,
    title: languageSchema,
  },
  { _id: false }
);
// Schema for contentItems array
const contentItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["video", "image"],
    },
    value: {
      type: String,
    },
  },
  { _id: false }
);

const detailSectionSchema = new mongoose.Schema(
  {
    title: languageSchema,
    description: languageSchema,
    detailAlignment: {
      type: String,
      enum: ["left", "right", "top", "bottom"],
      default: "left",
    },
    ...buttonConfigSchema.obj,
  },
  { _id: false }
);

// Detail Section Without Button Logo Image
const detailSectionWithoutLogoSchema = new mongoose.Schema(
  {
    title: languageSchema,
    description: languageSchema,
    detailAlignment: {
      type: String,
      enum: ["left", "right", "top", "bottom"],
      default: "left",
    },
    backgroundColor: String,
    ...buttonConfigWithoutLogoSchema.obj,
  },
  { _id: false }
);

// Hero 1
const hero1Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
  },
  { _id: false }
);

const design1Schema = new mongoose.Schema(
  {
    backgroundSection: {
      color: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    detailSection: detailSectionSchema,
    featuredImageSection: featuredImageSchema,
  },
  { _id: false }
);

const design2Schema = new mongoose.Schema(
  {
    backgroundSection: {
      backgroundImage: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    detailSection: detailSectionSchema,
  },
  { _id: false }
);
const design3Schema = new mongoose.Schema(
  {
    backgroundSection: {
      backgroundImage: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    detailSection: {
      title: languageSchema,
      description: languageSchema,
      titleAlignment: {
        type: String,
        enum: ["left", "right"],
        default: "left",
      },
    },
    logoSection: [
      {
        title: languageSchema,
        logoImage: String,
      },
    ],
  },
  { _id: false }
);
const design4Schema = new mongoose.Schema(
  {
    backgroundSection: {
      color: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    detailSection: detailSectionSchema,
    featuredImageSection: featuredImageSchema,
  },
  { _id: false }
);
const design5Schema = new mongoose.Schema(
  {
    backgroundSection: {
      color: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
    },

    featuredVideoSection: { featuredVideo: String },
  },
  { _id: false }
);
const design6Schema = new mongoose.Schema(
  {
    backgroundSection: {
      color: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    detailSection: detailSectionSchema,
    featuredImageSection: featuredImageSchema,
  },
  { _id: false }
);

const design7Schema = new mongoose.Schema(
  {
    backgroundSection: {
      backgroundImage: String,
      backgroundBgColor: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    detailSection: {
      title: languageSchema,
      titleAlignment: {
        type: String,
        enum: ["left", "right", "center"],
        default: "center",
      },
    },
    cardSection: [
      {
        cardImage: String,
        buttonActive: Boolean,
        buttonLink: String,
        buttonAlignment: {
          type: String,
          enum: ["left", "right", "center"],
          default: "right",
        },
        buttonLabelColor: {
          type: String,
          default: "#000000",
        },
        buttonBgColor: {
          type: String,
          default: "#000000",
        },
        buttonLabel: languageSchema,
        title: languageSchema,
        description: languageSchema,
      },
    ],
  },
  { _id: false }
);
const design8Schema = new mongoose.Schema(
  {
    backgroundSection: {
      backgroundImage: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    detailSection: {
      title: languageSchema,
      description: languageSchema,
      detailAlignment: {
        type: String,
        enum: ["left", "right"],
        default: "left",
      },
    },
    multipleImageVideoSection: {
      active: { type: Boolean, default: false },
      contentItems: { type: [contentItemSchema], default: [] },
    },
  },
  { _id: false }
);

const design10Schema = new mongoose.Schema(
  {
    backgroundSection: {
      backgroundImage: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    detailSection: detailSectionWithoutLogoSchema,
  },
  { _id: false }
);
const design11Schema = new mongoose.Schema(
  {
    backgroundSection: {
      color: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    quoteSection: {
      active: { type: Boolean, default: false },
      quote: languageSchema,
    },
    headerSection: headerSectionSchema,
    detailSection: {
      description: languageSchema,
      ...buttonConfigSchema.obj,
    },
    multiVideoSection: [
      {
        videoLink: String,
      },
    ],
  },
  { _id: false }
);

const design12Schema = new mongoose.Schema(
  {
    backgroundSection: {
      ...backgroundSectionSchema.obj,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    videoSection: {
      videoLink: String,
    },
  },
  { _id: false }
);

const design13Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
      backgroundImage: {
        type: String,
      },
    },
    detailSection: {
      detailAlignment: {
        type: String,
        enum: ["left", "right"],
        default: "left",
      },
      title: languageSchema,
      description: languageSchema,
      appleLink: String,
      googleLink: String,
      detailAlignImage: String,
      mainFeaturedImage: String,
    },
    bottomSection: {
      title: languageSchema,
      shortDescription: languageSchema,
    },
  },
  { _id: false }
);
const design9Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
      backgroundBgColor: {
        type: String,
      },
    },
    detailSection: {
      detailAlignment: {
        type: String,
        enum: ["left", "right"],
        default: "left",
      },
      title: languageSchema,
      description: languageSchema,
      appleLink: String,
      googleLink: String,
      detailAlignImage: String,
      mainFeaturedImage: String,
    },
  },
  { _id: false }
);

//Design 14
const design14Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      color: String,
    },
    detailSection: {
      detailAlignment: {
        type: String,
        enum: ["left", "right"],
        default: "left",
      },
      title: languageSchema,
      shortDescription: languageSchema,
    },
    cardSection: [cardDetailSchema],
  },
  { _id: false }
);

// Design 15 Schema
const design15Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      color: String,
      backgroundImage: String,
    },
    headerSection: {
      title: languageSchema,
    },
    detailSection: {
      backgroundColor: String,
      detailAlignment: {
        type: String,
        enum: ["left", "right"],
      },
      title: languageSchema,
      description: languageSchema,
      buttonActive: {
        type: Boolean,
        default: false,
      },
      buttonLink: String,
      buttonAlignment: {
        type: String,
        enum: ["left", "right", "center"],
      },
      buttonLabelColor: {
        type: String,
        default: "#000000",
      },
      buttonBgColor: {
        type: String,
        default: "#000000",
      },
      buttonLogoImage: String,
      buttonLabel: languageSchema,
    },
  },
  { _id: false }
);

const design16Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      color: String,
    },
    featuredImageSection: featuredImageSchema,
    detailSection: {
      title: languageSchema,
      titleBackgroundImage: String,
      description: languageSchema,
      buttonActive: {
        type: Boolean,
        default: false,
      },
      buttonLink: String,
      buttonAlignment: {
        type: String,
        enum: ["left", "right", "center"],
      },
      buttonLabelColor: {
        type: String,
        default: "#000000",
      },
      buttonBgColor: {
        type: String,
        default: "#000000",
      },
      buttonLabel: languageSchema,
    },
  },
  { _id: false }
);

// Design 17
const design17Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      color: String,
    },
    cardSection: [cardDetailWithoutDescSchema],
  },
  { _id: false }
);

// Design 18
const design18Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      backgroundImage: String,
    },
    headingSection: {
      active: { type: Boolean, default: false },
      topImage: String,
      title: languageSchema,
      description: languageSchema,
    },
    featuredImageSection: {
      ...featuredImageSchema.obj,
      title: languageSchema,
    },
    detailSection: {
      eventDescription: languageSchema,
      buttonActive: {
        type: Boolean,
        default: false,
      },
      buttonLink: String,
      buttonAlignment: {
        type: String,
        enum: ["left", "right", "center"],
      },
      buttonLabelColor: {
        type: String,
        default: "#000000",
      },
      buttonBgColor: {
        type: String,
        default: "#000000",
      },
      buttonLabel: languageSchema,
    },
  },
  { _id: false }
);

// Design 19
const design19Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      backgroundImage: String,
    },
    cardSection: [cardDetailWithLocationSchema],
  },
  { _id: false }
);

//Design 20
const design20Schema = new mongoose.Schema(
  {
    backgroundSection: {
      color: String,
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    headingSection: {
      title: languageSchema,
      belowImage: String,
    },
    detailSection: [
      {
        cardImage: String,
        buttonActive: {
          type: Boolean,
          default: false,
        },
        buttonLink: String,
        buttonAlignment: {
          type: String,
          enum: ["left", "right", "center"],
        },
        buttonLabelColor: {
          type: String,
          default: "#000000",
        },
        buttonBgColor: {
          type: String,
          default: "#000000",
        },
        buttonLabel: languageSchema,
        title: languageSchema,
        description: languageSchema,
      },
    ],
  },
  { _id: false }
);

//Design 21
const design21Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
  },
  { _id: false }
);

// Design 22
const design22Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      deskBackgroundImage: String,
      mobBackgroundImage: String,
    },
    detailSection: {
      title: languageSchema,
      buttonActive: {
        type: Boolean,
        default: false,
      },
      buttonLink: String,
      buttonAlignment: {
        type: String,
        enum: ["left", "right", "center"],
      },
      buttonLabelColor: {
        type: String,
        default: "#000000",
      },
      buttonBgColor: {
        type: String,
        default: "#000000",
      },
      buttonLabel: languageSchema,
    },
  },
  { _id: false }
);

//Design 23 Schema
const design23Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      deskBackgroundImage: String,
      mobBackgroundImage: String,
    },
  },
  { _id: false }
);

// Design 24 Schema
const design24Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
    },
    headerSection: {
      title: languageSchema,
    },
    detailSection: {
      mapLink: String,
      cardSection: [cardWithTitleDescSchema],
    },
  },
  { _id: false }
);

// Design 25 Schema
const design25Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
      color: String,
    },
    headerSection: {
      title: languageSchema,
    },
  },
  { _id: false }
);

// Design 26 Schema
const design26Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
      color: String,
    },
    headerSection: {
      active: { type: Boolean, default: false },
      title: languageSchema,
    },
  },
  { _id: false }
);

//Design 27 Schema
const design27Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      backgroundBgColor: String,
    },
    cardSection: [cardDetailSchema],
  },
  { _id: false }
);

// Design 28 Schema
const design28Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
      backgroundBgColor: String,
    },
    featuredImageSection: {
      firstImage: String,
      secondImage: String,
      thirdImage: String,
      fourthImage: String,
      fifthImage: String,
      title: languageSchema,
    },
    detailSection: {
      title: languageSchema,
      description: languageSchema,
    },
  },
  { _id: false }
);

// Design  29
const design29Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
    },
    featuredImageSection: featuredImageSchema,
    detailSeciton: detailSectionWithoutLogoSchema,
    cardSection: [
      {
        title: languageSchema,
      },
    ],
  },
  { _id: false }
);

// Design 30
const design30Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
      backgroundImage: String,
    },
    detailSection: {
      detailAlignment: {
        type: String,
        enum: ["left", "right"],
        default: "left",
      },
      title: languageSchema,
      description: languageSchema,
    },
  },
  { _id: false }
);

// Design 31
const design31Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
      backgroundImage: String,
    },
    detailSection: {
      featuredImage: String,
      title: languageSchema,
      description: languageSchema,
    },
  },
  { _id: false }
);

// Design 32
const design32Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
  },
  { _id: false }
);

// Design 33 Schema
const design33Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "full",
      },
      backgroundBgColor: String,
    },
    featuredImageSection: {
      leftImage: String,
      midTopImage: String,
      midBottomImage: String,
      rightImage: String,
    },
    detailSection: {
      detailAlignment: {
        type: String,
        enum: ["left", "right"],
        default: "left",
      },
      title: languageSchema,
      description: languageSchema,
    },
  },
  { _id: false }
);

// Design 34
const design34Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
  },
  { _id: false }
);

// Design 35
const design35Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    detailSection: {
      title: languageSchema,
    },
  },
  { _id: false }
);

// Design 36
const design36Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
  },
  { _id: false }
);

// Design 37
const design37Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      backgroundBgColor: String,
    },
    detailSection: {
      title: languageSchema,
      description: languageSchema,
    },
  },
  { _id: false }
);

// Design 38
const design38Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      backgroundBgColor: String,
    },
    detailSection: {
      title: languageSchema,
      description: languageSchema,
    },
  },
  { _id: false }
);

// Design 39
const design39Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      backgroundBgColor: String,
    },
    featuredImageSection: {
      featuredImage: String,
      imageAlignment: {
        type: String,
        enum: ["left", "center", "right"],
        default: "left",
      },
      imagePosition: {
        type: String,
        enum: ["top", "bottom"],
        default: "top",
      },
    },
    detailSection: {
      title: languageSchema,
      description: languageSchema,
      quotes: languageSchema,
      subTitle: languageSchema,
    },
  },
  { _id: false }
);

//Heading 1 Schema
const heading1Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      color: String,
    },
    headerSection: {
      leftImage: String,
      rightImage: String,
      title: languageSchema,
      shortDescription: languageSchema,
    },
  },
  { _id: false }
);

//Heading 2 Schema
const heading2Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      color: String,
    },
    headerSection: {
      leftImage: String,
      rightImage: String,
      bottomImage: String,
      title: languageSchema,
      shortDescription: languageSchema,
    },
  },
  { _id: false }
);

//Heading 3 Schema
const heading3Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      color: String,
    },
    headerSection: {
      title: languageSchema,
    },
  },
  { _id: false }
);

//Heading 4 Schema
const heading4Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      color: String,
    },
    headerSection: {
      bottomImage: String,
      title: languageSchema,
    },
  },
  { _id: false }
);

//Heading 5 Schema
const heading5Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
      color: String,
    },
    headerSection: {
      leftImage: String,
      rightImage: String,
      title: languageSchema,
    },
  },
  { _id: false }
);

//FAQ 1 Schema
const faq1Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    faqTitle: {
      title: languageSchema,
    },
  },
  { _id: false }
);

//FAQ 2 Schema
const faq2Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    faqTitle: {
      title: languageSchema,
    },
  },
  { _id: false }
);

//FAQ 3 Schema
const faq3Schema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
    faqTitle: {
      title: languageSchema,
    },
  },
  { _id: false }
);

//Donation Schema
const donationSchema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
  },
  { _id: false }
);

//Overview Schema
const overviewSchema = new mongoose.Schema(
  {
    backgroundSection: {
      sectionType: {
        type: String,
        enum: ["full", "container"],
        default: "container",
      },
    },
  },
  { _id: false }
);

// Final Event Section Schema
const MeditationEventSectionSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MeditationEvent",
    },
    name: {
      type: String,
      required: [true, "Please required a Valid Section Name"],
    },
    sequence: {
      type: Number,
    },
    active: {
      type: Boolean,
      default: false,
    },
    scrollCSSId: String,
    designState: designStateSchema,
    hero1: hero1Schema,
    design1: design1Schema,
    design2: design2Schema,
    design3: design3Schema,
    design4: design4Schema,
    design5: design5Schema,
    design6: design6Schema,
    design7: design7Schema,
    design8: design8Schema,
    design9: design9Schema,
    design10: design10Schema,
    design11: design11Schema,
    design12: design12Schema,
    design13: design13Schema,
    design14: design14Schema,
    design15: design15Schema,
    design16: design16Schema,
    design17: design17Schema,
    design18: design18Schema,
    design19: design19Schema,
    design20: design20Schema,
    design21: design21Schema,
    design22: design22Schema,
    design23: design23Schema,
    design24: design24Schema,
    design25: design25Schema,
    design26: design26Schema,
    design27: design27Schema,
    design28: design28Schema,
    design29: design29Schema,
    design30: design30Schema,
    design31: design31Schema,
    design32: design32Schema,
    design33: design33Schema,
    design34: design34Schema,
    design35: design35Schema,
    design36: design36Schema,
    design37: design37Schema,
    design38: design38Schema,
    design39: design39Schema,
    heading1: heading1Schema,
    heading2: heading2Schema,
    heading3: heading3Schema,
    heading4: heading4Schema,
    heading5: heading5Schema,
    faq1: faq1Schema,
    faq2: faq2Schema,
    faq3: faq3Schema,
    donation: donationSchema,
    overview: overviewSchema,
  },
  { timestamps: true }
);

// Model
const MeditationEventSectionModel =
  mongoose.models.MeditationEventSectionModel ||
  mongoose.model(
    "MeditationEventSectionModel",
    MeditationEventSectionSchema,
    "meditation_section_events_lists"
  );

module.exports = { MeditationEventSectionModel };
