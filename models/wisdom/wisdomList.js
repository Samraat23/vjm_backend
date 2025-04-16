const mongoose = require("mongoose");

const wisdomListSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please Provide a Valid Wisdom List Title"],
      index: true
    },
    shortDescription: {
      type: String,
      required: [true, "Please Provide the Wisdom List Description"],
    },
    active: {
      type: Boolean,
      default: false,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tags: [{ type: mongoose.Schema.ObjectId, ref: "tags" }],
    categories: [{ type: mongoose.Schema.ObjectId, ref: "WisdomCategory" }],
    prefered_language: {
      type: String,
      enum: ["hi", "en"],
      default: "en",
    },
    content_type: {
      type: String,
      enum: ["general", "prayer", "quotes", "jaago"],
      required: [true, "Please Select the Content Type"],
    },
    prefered_content_type: {
      type: String,
      enum: ["article", "audio", "video"],
    },
    google_speech: {
      type: Boolean,
      default: false,
    },
    general_prayer_content_type: {
      article: { type: Boolean, default: false },
      audio: { type: Boolean, default: false },
      video: { type: Boolean, default: false },
    },
    general_prayer_content: {
      article: {
        banner_image: {
          type: String,
        },
        thumbnail_image: {
          type: String,
        },
      },
      video: {
        banner_image: {
          type: String,
        },
        thumbnail_image: {
          type: String,
        },
        video_link: {
          type: String,
        },
      },
      audio: {
        banner_image: {
          type: String,
        },
        thumbnail_image: {
          type: String,
        },
        audiofile: {
          type: String,
        },
      },
    },
    jaago_content: {
      banner_image: {
        type: String,
      },
      thumbnail_image: {
        type: String,
      },
      jaago_link: {
        type: String,
      }
    },
    quotes_content: {
      type: String,
    },
    metaTitle: {
      type: String,
    },
    metaDescription: {
      type: String,
    },
    metaKeywords: {
      type: String,
    },
    customCode_Header:{
      type:String
    },
    seo_image:{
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
    thumbnail_image: {
      type: String,
    },
    web: {
      general_prayer: {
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
      },
      quotes: {
        text: {
          by: {
            en: {
              type: String,
            },
            hi: {
              type: String,
            },
          },
          quote: {
            en: {
              type: String,
            },
            hi: {
              type: String,
            },
          },
        },
        quote_image: {
          en: String,
          hi: String,
        },
      },
      jaago: {
        title: {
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
      },
      active: {
        type: Boolean,
        default: false,
      },
    },
    app: {
      general_prayer: {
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
      },
      quotes: {
        text: {
          by: {
            en: {
              type: String,
            },
            hi: {
              type: String,
            },
          },
          quote: {
            en: {
              type: String,
            },
            hi: {
              type: String,
            },
          },
        },
        quote_image: {
          en: String,
          hi: String,
        },
      },
      jaagoo: {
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
      },
      active: {
        type: Boolean,
        default: false,
      },
    },
    createdAt: {
      type: Date,
      default: Date.now(),
    }
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
);

// Creating Indexes for Performance Optimization
wisdomListSchema.index({ title: 1 });
wisdomListSchema.index({ slug: 1 }, { unique: true });

const WisdomList =
  mongoose.models.WisdomList ||
  mongoose.model("WisdomList", wisdomListSchema, "wisdom_lists");
module.exports = WisdomList;
