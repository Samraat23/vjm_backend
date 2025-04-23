const mongoose = require("mongoose");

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
      ref: "WisdomPodcastAlbumList",
    },
    tags: [{ type: mongoose.Schema.ObjectId, ref: "tags" }],
    categories: [{ type: mongoose.Schema.ObjectId, ref: "WisdomCategory" }],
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
    customCode: {
      type: String,
    },
    seoImage: {
      type: String,
    },
    mob_banner_image: {
      type: String,
    },
    sequence: {
      type: Number,
    },
    episodeLogo_image: {
      type: String,
    },
    banner_image: {
      type: String,
    },
    thumbnail_image: {
      type: String,
    },
    duration: {
      en: {
        type: String,
      },
      hi: {
        type: String,
      },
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

// Creating Indexes for Performance Optimization
wisdomPodcastEpisodeListSchema.index({ title: 1 });
wisdomPodcastEpisodeListSchema.index({ slug: 1 }, { unique: true });
wisdomPodcastEpisodeListSchema.index({ active: 1 });

const WisdomPodcastEpisodeList =
  mongoose.models.WisdomPodcastEpisodeList ||
  mongoose.model(
    "WisdomPodcastEpisodeList",
    wisdomPodcastEpisodeListSchema,
    "wisdom_podcast_episode_lists"
  );
module.exports = WisdomPodcastEpisodeList;
