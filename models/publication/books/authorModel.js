const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const authorSchema = new mongoose.Schema(
    {

        banner_image: { type: String },
        name: languageSchema,
        slug: languageSchema,
        description: languageSchema,
    },
    {
        timestamps: true,
    }
);

const AuthoreName =
  mongoose.models.authorname ||
  mongoose.model("authorname", authorSchema);
module.exports = AuthoreName;
