const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

const purnimaSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please Provide a Valid Purnima Name"]
    },
    active: {
        type: Boolean,
        default: false,
    },
    sequence: {
        type: Number,
    },
    pooja: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "poojalists"
    },
    content: {
        title: languageSchema,
        date: languageSchema,
        time: languageSchema,
        vrat: languageSchema,
    }
});

const PoojaPurnimaModel = mongoose.models.poojapurnimalists || mongoose.model("poojapurnimalists", purnimaSchema);
module.exports = PoojaPurnimaModel;