const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Please Provide a Valid Event Title Name"],
    },
    sequence: {
        type: Number,
    },
    dateTime: {
        type: Date,
        required: [true, "Please Select the Date and Time Value of the Yugrishi Pooja Event"],
    },
    pooja: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "poojalists"
    },
    desk_banner_image: {
        type: String,
    },
    mob_banner_image: {
        type: String,
    },
    thumbnail_image: {
        type: String,
    },
    content: {
        title: languageSchema,
        shortDescription: languageSchema,
        description: languageSchema,
        location: languageSchema,
    },
    active: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
})

const PoojaEventModel = mongoose.models.poojaevents || mongoose.model("poojaevents", eventSchema);
module.exports = PoojaEventModel;