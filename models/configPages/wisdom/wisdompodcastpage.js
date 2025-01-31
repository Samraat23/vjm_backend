const mongoose = require("mongoose");
const {languageSchema} = require("../../../utils/schema");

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
      fulldescription: languageSchema,
    },
    mob: {
      title: languageSchema,
      description: languageSchema,
      fulldescription: languageSchema,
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


const WisdomPodcastPageConfig =
    mongoose.models.wisdompodcastconfigs ||
    mongoose.model("wisdompodcastconfig", wisdomPodcastConfigPageSchema);
module.exports = WisdomPodcastPageConfig;