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
        ref: "SpecialEvent"
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const specialGalleryModel =
    mongoose.models.specialGalleryModel ||
    mongoose.model("specialGalleryModel", gallerySchema, "special_gallery_event_list");

module.exports = { specialGalleryModel };

