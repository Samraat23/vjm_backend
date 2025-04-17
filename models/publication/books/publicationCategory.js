const mongoose = require("mongoose");

const publicationCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid publication Category Name"],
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
      unique: true,
      index: true,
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
    mob_banner_image:{
      type:String
    },
    sequence: {
      type: Number,
    },
    banner_image: {
      type: String,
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
        default: false,
      },
    },
    app: {
      title: {
        en: {
          type: String,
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
publicationCategorySchema.index({ title: 1 });
publicationCategorySchema.index({ active: 1 });
publicationCategorySchema.index({ slug: 1 }, { unique: true });

const PublicationCategory =
  mongoose.models.PublicationCategory ||
  mongoose.model("PublicationCategory", publicationCategorySchema, "publication_categories");
module.exports = PublicationCategory;
