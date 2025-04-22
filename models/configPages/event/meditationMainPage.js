const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const meditationEventConfigSchema = new mongoose.Schema(
    {
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "MeditaionEvent",
        },
        mainVideoSection: {
            videoLink: {
                type: String,
                required: true,
            },
            active: { type: Boolean, default: true },
        },

        headerType: {
            type: String,
            enum: ["common", "self"],
            default: "common",
        },

    },
    {
        timestamps: true,
    }
);


const MeditationEventConfigSchema =
    mongoose.models.MeditationEventConfigSchema ||
    mongoose.model(
        "MeditationEventConfigSchema",
        meditationEventConfigSchema,
        "meditation_event_configs"
    );

module.exports = { MeditationEventConfigSchema };
