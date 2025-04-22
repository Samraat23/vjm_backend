const mongoose = require("mongoose");
const { languageSchema } = require("@utils/schema");

const poojaListSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please Provide a Valid Yugrishi Pooja Titie"],
      index: true,
    },
    slug: {
      type: String,
      index: true,
      unique: true,
    },
    shortDescription: {
      type: String,
    },
    sequence: {
      type: Number,
    },
    categories: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PoojaCategoryModel",
    },
    mainItems: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PoojaMainItemsModel",
      },
    ],
    subItems: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PoojaSubItemsModel",
      },
    ],
    metaTitle: {
      type: String,
    },
    metaDescription: {
      type: String,
    },
    metaKeywords: {
      type: String,
    },
    customCode: {
      type: String,
    },
    seoImage: {
      type: String,
    },
    active: {
      type: Boolean,
      default: false,
    },
    desk_banner_image: {
      type: String,
    },
    mob_banner_image: {
      type: String,
    },
    thumbnail_image: {
      type: String,
    },
    web: {
      title: languageSchema,
      shortDescription: languageSchema,
      description: languageSchema,
      cardShortDescription: languageSchema,
      active: {
        type: Boolean,
        default: false,
      },
    },
    app: {
      title: languageSchema,
      shortDescription: languageSchema,
      description: languageSchema,
      cardShortDescription: languageSchema,
      active: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

const PoojaListFAQSchema = new mongoose.Schema({
  regards: {
    type: String,
    require: [true, "Please Provide a Valid Name"],
  },
  sequence: {
    type: Number,
  },
  pooja: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PoojaListModel",
  },
  faq: {
    question: {
      en: String,
      hi: String,
    },
    answer: {
      en: String,
      hi: String,
    },
  },
  active: {
    type: Boolean,
    default: false,
  },
});

// Creating Index for Better Performance Optimization
poojaListSchema.index({ title: 1 });
poojaListSchema.index({ slug: 1 }, { unique: true });
poojaListSchema.index({ "web.title.en": 1 });
poojaListSchema.index({ "app.title.en": 1 });

module.exports = {
  PoojaListModel:
    mongoose.models.PoojaListModel ||
    mongoose.model("PoojaListModel", poojaListSchema, "pooja_lists"),
  PoojaListFAQModel:
    mongoose.models.PoojaListFAQModel ||
    mongoose.model("PoojaListFAQModel", PoojaListFAQSchema, "pooja_list_faqs"),
};
