const mongoose = require("mongoose");

const wisdomCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please Provide a Valid Wisdom Category Name"],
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

const wisdomListSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please Provide a Valid Wisdom List Title"],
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
    },
    tags: [{ type: mongoose.Schema.ObjectId, ref: "tags" }],
    categories: [{ type: mongoose.Schema.ObjectId, ref: "wisdomcategories" }],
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
      general_prayer_article: {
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
      general_prayer_video: {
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
      general_prayer_audio: {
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
    app: {
      general_prayer_article: {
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
      general_prayer_video: {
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
      general_prayer_audio: {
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
  },
  {
    timestamps: true,
  }
);

const wisdomPodcastAlbumList = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please Provide a Valid Wisdom Podcast Album Title"],
    },
    shortDescription: {
      type: String,
      required: [true, "Please Provide a Short Description of Podcast Album"],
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
    tags: [{ type: mongoose.Schema.ObjectId, ref: "tags" }],
    categories: [{ type: mongoose.Schema.ObjectId, ref: "wisdomcategories" }],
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

const wisdomPodcastEpisodeListSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please Provide a Valid Wisdom Podcast Episode Title"],
    },
    shortDescription: {
      type: String,
      required: [
        true,
        "Please Provide the Wisdom Podcast Episode Short Description",
      ],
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
    parentAlbum: {
      type: mongoose.Schema.ObjectId,
      ref: "wisdompodcastalbumlists"
    },
    tags: [{ type: mongoose.Schema.ObjectId, ref: "tags" }],
    categories: [{ type: mongoose.Schema.ObjectId, ref: "wisdomcategories" }],
    prefered_language: {
      type: String,
      enum: ["hi", "en"],
      default: "en",
    },
    content_type: {
      audio: Boolean,
      video: Boolean,
    },
    episodeContent: {
      video: {
        video_link: {
          type: String,
        },
      },
      audio: {
        audiofile: {
          type: String,
        },
      },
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
    sequence: {
      type: Number,
    },
    episodeLogo_image: {
      type: String
    },
    banner_image: {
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
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = {
  WisdomCategory:
    mongoose.models.wisdomcategories ||
    mongoose.model("wisdomcategories", wisdomCategorySchema),
  WisdomList:
    mongoose.models.wisdomlists ||
    mongoose.model("wisdomlists", wisdomListSchema),
  WisdomPodcastAlbumList:
    mongoose.models.wisdompodcastalbumlists ||
    mongoose.model("wisdompodcastalbumlists", wisdomPodcastAlbumList),
  WisdomPodcastEpisodeList:
    mongoose.models.wisdompodcastepisodelits ||
    mongoose.model("wisdompodcastepisodelits", wisdomPodcastEpisodeListSchema),
};
