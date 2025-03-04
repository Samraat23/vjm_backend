const mongoose = require("mongoose")
const { languageSchema } = require("../../utils/schema");

const poojaListSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Please Provide a Valid Yugrishi Pooja Titie"]
    },
    slug: {
        type: String
    },
    shortDescription: {
        type: String,
    },
    sequence: {
        type: Number,
    },
    categories: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "poojacategories"
    },
    mainItems: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "poojamainitems"
    }],
    subItems: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "poojasubitems"
    }],
    metaTitle: {
        type: String,
    },
    metaDescription: {
        type: String,
    },
    metaKeywords: {
        type: String
    },
    active: {
        type: Boolean,
        default: false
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
    web: {
        title: languageSchema,
        shortDescription: languageSchema,
        description: languageSchema,
        active: {
            type: Boolean,
            default: false
        }
    },
    app: {
        title: languageSchema,
        shortDescription: languageSchema,
        description: languageSchema,
        active: {
            type: Boolean,
            default: false
        }
    }
}, {
    timestamps: true,
})

const PoojaListFAQSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            require: [true, "Please Provide a Valid Name"]
        },
        sequence: {
            type: Number,
        },
        web: {
            question: {
                en: String,
                hi: String
            },
            answer: {
                en: String,
                hi: String,
            },
            active: {
                type: Boolean,
                default: false,
            },
        },
        app: {
            question: {
                en: String,
                hi: String
            },
            answer: {
                en: String,
                hi: String,
            },
            active: {
                type: Boolean,
                default: false,
            },
        },
        active: {
            type: Boolean,
            default: false,
        },
    }
)

module.exports = {
    PoojaListModel: mongoose.models.poojalists || mongoose.model("poojalists", poojaListSchema),
    PoojaListFAQModel: mongoose.models.poojalistfaqs || mongoose.model("poojalistfaqs", PoojaListFAQSchema),
};