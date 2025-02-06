const mongoose = require("mongoose");

const authorSchema = new mongoose.Schema(
    {

        banner_image: { type: String },
        thumbnail_image: { type: String },
        author_image: { type: String },
        name: { type: String },
        slug: { type: String },
        title: {
            en: {
                type: String,
              },
              hi: {
                type: String,
              },
        },
        
    },
    {
        timestamps: true,
    }
);

const Author =
  mongoose.models.author ||
  mongoose.model("author", authorSchema);
module.exports = Author;
