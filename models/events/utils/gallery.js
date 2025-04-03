const mongoose = require("mongoose");



const gallerySchema = new mongoose.Schema({
    name: {
        type: String,
        require: [true, "Name field is required"]

    },
    galleryImage: {
        type: String,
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
    mongoose.models.galleryModel ||
    mongoose.model("galleryModel", gallerySchema, "gallery_event_list");

module.exports = { galleryModel };

