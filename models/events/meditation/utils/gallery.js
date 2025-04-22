const mongoose = require("mongoose");

const meditationGallerySchema = new mongoose.Schema({
    name: {
        type: String,
        require: [true, "Name field is required"]
    },
    type: {
        type: String,
        enum: ["video", "image"],
        required: true,
    },
    value: {
        type: String,
        required: true,
    },
    sequence: {
        type: Number,
        default: 0
    },
    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MeditationEvent"
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const meditationGalleryModel =
    mongoose.models.meditationGalleryModel ||
    mongoose.model("meditationGalleryModel", meditationGallerySchema, "meditation_gallery_event_list");

module.exports = { meditationGalleryModel };