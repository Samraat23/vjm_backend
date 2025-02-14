const Tags = require("../../models/tags/tagsModel");
const getMatchingTagIds = async (textSearch, selectedLanguage) => {
    const matchingTags = await Tags.find({
        [`title.${selectedLanguage}`]: { $regex: textSearch, $options: "i" },
    }).select("_id");
    return matchingTags.map((tag) => tag?._id);
};

module.exports = { getMatchingTagIds }