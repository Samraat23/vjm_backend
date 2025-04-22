const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const annuallyEventConfigSchema = new mongoose.Schema(
    {
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "AnnuallyEvent",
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


const AnnuallyEventConfigModel =
    mongoose.models.AnnuallyEventConfigModel ||
    mongoose.model(
        "AnnuallyPageConfigModel",
        annuallyEventConfigSchema,
        "annually_event_configs"
    );

module.exports = { AnnuallyEventConfigModel };
