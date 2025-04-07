const mongoose = require("mongoose");



const subGallerySchema = new mongoose.Schema({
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
    subEventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MonthlySubEventListModel"
    },
    active: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true
})

const SubGalleryModel =
    mongoose.models.SubGalleryModel ||
    mongoose.model("SubGalleryModel", subGallerySchema, "sub_gallery_event_list");

module.exports = { SubGalleryModel };

