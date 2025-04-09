const mongoose = require("mongoose");

const gallerySchema = new mongoose.Schema({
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
        ref: "MonthlyEvent"
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const galleryModel =
    mongoose.models.annuallyGalleryModel ||
    mongoose.model("annuallyGalleryModel", gallerySchema, "annually_gallery_event_list");

module.exports = { galleryModel };