const mongoose = require("mongoose");

const publicationCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid publication Category Name"],
    },
    active: {
      type: Boolean,
      default: false,
    },
    slug: {
      type: String,
      required: true,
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

const PublicationCategory =
  mongoose.models.publicationcategories ||
  mongoose.model("publicationcategories", publicationCategorySchema);
module.exports = PublicationCategory;
