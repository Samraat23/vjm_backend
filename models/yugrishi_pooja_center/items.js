const mongoose = require("mongoose");
const { languageSchema } = require("../../utils/schema");

const poojaMainItemsSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please Provide a Valid Main Items Name"],
    },
    subType: {
        type: String,
        required: [true, "Please Select a Valid Sub Type Value Yes/No"],
        enum: ["yes", "no"],
    },
    price: {
        type: Number,
    },
    content: {
        title: languageSchema,
        shortDescription: languageSchema,
        description: languageSchema,
    },
    active: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
});

const poojaSubItemsSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please Provide a Valid Main Items Name"],
    },
    mainItems: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "poojamainitems"
    }],
    price: {
        type: Number,
        default: 0,
    },
    content: {
        title: languageSchema,
        shortDescription: languageSchema,
        description: languageSchema,
    },
    active: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
});

const PoojaMainItemsModel = mongoose.models.poojamainitems || mongoose.model("poojamainitems", poojaMainItemsSchema);
const PoojaSubItemsModel = mongoose.models.poojasubitems || mongoose.model("poojasubitems", poojaSubItemsSchema);

module.exports = { PoojaMainItemsModel, PoojaSubItemsModel }
