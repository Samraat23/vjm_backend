const mongoose = require("mongoose");
const { languageSchema } = require("../utils/schema");

const wisdomConfigPageSchema = new mongoose.Schema({
  metaTitle: {
    type: String,
  },
  metaDescription: {
    type: String,
  },
  metaKeyword: {
    type: String,
  },
  web: {
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
    },
    desk: {
      title: languageSchema,
      description: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
    },
  },
  app: {
    app_images: {
      app_banner_image: { type: String },
    },
    title: languageSchema,
    description: languageSchema,
  },
});

const wisdomPodcastConfigPageSchema = new mongoose.Schema({
  metaTitle: {
    type: String,
  },
  metaDescription: {
    type: String,
  },
  metaKeyword: {
    type: String,
  },
  web: {
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
    },
    desk: {
      title: languageSchema,
      description: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
    },
  },
  app: {
    app_images: {
      app_banner_image: { type: String },
    },
    title: languageSchema,
    description: languageSchema,
  },
});

const wisdomPrayerConfigSchema = new mongoose.Schema({
  metaTitle: {
    type: String,
  },
  metaDescription: {
    type: String,
  },
  metaKeyword: {
    type: String,
  },
  web: {
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
    },
    desk: {
      title: languageSchema,
      description: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
    },
  },
  app: {
    app_images: {
      app_banner_image: { type: String },
    },
    title: languageSchema,
    description: languageSchema,
  },
});

const wisdomDetailsConfigSchema = new mongoose.Schema({
  metaTitle: {
    type: String,
  },
  metaDescription: {
    type: String,
  },
  metaKeyword: {
    type: String,
  },
  web: {
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
    },
    desk: {
      title: languageSchema,
      description: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
    },
  },
  app: {
    app_images: {
      app_banner_image: { type: String },
    },
    title: languageSchema,
    description: languageSchema,
  },
});

const wisdomCategoryConfigSchema = new mongoose.Schema({
  metaTitle: {
    type: String,
  },
  metaDescription: {
    type: String,
  },
  metaKeyword: {
    type: String,
  },
  web: {
    web_images: {
      desk_banner_image: { type: String },
      mob_banner_image: { type: String },
    },
    desk: {
      title: languageSchema,
      description: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
    },
  },
  app: {
    app_images: {
      app_banner_image: { type: String },
    },
    title: languageSchema,
    description: languageSchema,
  },
});

module.exports = {
  WisdomPageConfig:
    mongoose.models.wisdomconfigpages ||
    mongoose.model("wisdomconfigpages", wisdomConfigPageSchema),
  WisdomPrayerConfig:
    mongoose.models.wisdomPrayerconfigs ||
    mongoose.model("wisdomPrayerconfigs", wisdomPrayerConfigSchema),
  WisdomDetailsConfig:
    mongoose.models.wisdomdetailsconfigs ||
    mongoose.model("wisdomdetailsconfigs", wisdomDetailsConfigSchema),
  WisdomCategoryConfig:
    mongoose.models.wisdomcategoryconfigs ||
    mongoose.model("wisdomcategoryconfigs", wisdomCategoryConfigSchema),
  WisdomPodcastPageConfig:
    mongoose.models.wisdompodcastconfigs ||
    mongoose.model("wisdompodcastconfig", wisdomPodcastConfigPageSchema),
};
