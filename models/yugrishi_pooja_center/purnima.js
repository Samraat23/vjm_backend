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
    date: {
        type: Date,
        required: [true, "Please Provide a Valid Date for Purnima List"],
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