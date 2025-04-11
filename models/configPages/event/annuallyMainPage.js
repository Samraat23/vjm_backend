const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const annuallyEventConfigSchema = new mongoose.Schema(
    {
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "AnnualEvent",
        },
        mainVideoSection: {
            videoLink: {
                type: String,
                required: true,
            },
            active: { type: Boolean, default: true },
        },

        faqSection: {
            active: { type: Boolean, default: false },
            title: { type: languageSchema, default: {} },
        },

        giftSection: {
            active: { type: Boolean, default: false },
            leftImage: { type: String, default: "" },
            rightImage: { type: String, default: "" },
            bottomImage: { type: String, defalt: "" },
            content: {
                title: { type: languageSchema, default: {} },
                ShortDescription: { type: languageSchema, default: {} },
            }
        },

        benefitsSection: {
            active: { type: Boolean, default: false },
            title: { type: languageSchema, default: {} },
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
