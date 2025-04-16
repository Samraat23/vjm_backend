const mongoose = require("mongoose");

const wisdomCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid Wisdom Category Name"],
      index: true,
    },
    active: {
      type: Boolean,
      default: false,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      index: true,
      unique: true,
    },
    tags: [{ type: mongoose.Schema.ObjectId, ref: "tags" }],
    metaTitle: {
      type: String,
    },
    metaDescription: {
      type: String,
    },
    metaKeywords: {
      type: String,
    },
    customCode:{
      type:String
    },
    seoImage:{
      type:String
    },
    sequence: {
      type: Number,
    },
    banner_image: {
      type: String,
    },
    mob_banner_image:{
      type:String
    },
    logo_image: {
      type: String,
    },
    thumbnail_image: {
      type: String,
    },
    web: {
      title: {
        en: {
          type: String,
          index: true,
        },
        hi: {
          type: String,
        },
      },
      description: {
        en: {
          type: String,
        },
        hi: {
          type: String,
        },
      },
      shortDescription: {
        en: {
          type: String,
        },
        hi: {
          type: String,
        },
      },
      bottomDescription: {
        en: {
          type: String,
        },
        hi: {
          type: String,
        },
      },
      active: {
        type: Boolean,
        default: false,
      },
    },
    app: {
      title: {
        en: {
          type: String,
          index: true,
        },
        hi: {
          type: String,
        },
      },
      description: {
        en: {
          type: String,
        },
        hi: {
          type: String,
        },
      },
      shortDescription: {
        en: {
          type: String,
        },
        hi: {
          type: String,
        },
      },
      active: {
        type: Boolean,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Creating Indexes for Performance Optimization
wisdomCategorySchema.index({ name: 1 });
wisdomCategorySchema.index({ slug: 1 }, { unique: true });
wisdomCategorySchema.index({ "web.title.en": 1 });
wisdomCategorySchema.index({ "app.title.en": 1 });
wisdomCategorySchema.index({ active: 1, name: 1 });

const WisdomCategory =
  mongoose.models.WisdomCategory ||
  mongoose.model("WisdomCategory", wisdomCategorySchema, "wisdom_categories");
module.exports = WisdomCategory;
