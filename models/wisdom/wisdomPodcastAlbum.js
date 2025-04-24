const mongoose = require("mongoose");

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
    trailer: {
      title: {
        en: String,
        hi: String,
      },
      by: {
        en: String,
        hi: String,
      },
      shortDescription: {
        en: String,
        hi: String,
      },
      trailerDuration: {
        en: String,
        hi: String,
      },
      trailer_link: String,
    },
    prefered_language: {
      type: String,
      enum: ["hi", "en"],
      default: "en",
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
    sequence: {
      type: Number,
    },
    tags: [{ type: mongoose.Schema.ObjectId, ref: "tags" }],
    categories: [{ type: mongoose.Schema.ObjectId, ref: "WisdomCategory" }],
    desk_banner_image: {
      type: String,
    },
    mob_banner_image: {
      type: String,
    },
    thumbnail_image: {
      type: String,
    },
    trailer_thumbnail_image: {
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
wisdomPodcastAlbumList.index({ title: 1 });
wisdomPodcastAlbumList.index({ slug: 1 }, { unique: true });
wisdomPodcastAlbumList.index({ active: 1 });

const WisdomPodcastAlbumList =
  mongoose.models.WisdomPodcastAlbumList ||
  mongoose.model(
    "WisdomPodcastAlbumList",
    wisdomPodcastAlbumList,
    "wisdom_podcast_album_lists"
  );

module.exports = WisdomPodcastAlbumList;
