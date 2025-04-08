const mongoose = require("mongoose");
const { languageSchema } = require("../../../utils/schema");

const annuallyEventConfigSchema = new mongoose.Schema(
    {
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "AnnualEvent",
        },

        faqSection: {
            active: { type: Boolean, default: false },
            title: { type: languageSchema, default: {} },
        }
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
