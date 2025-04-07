const mongoose = require('mongoose');
const { languageSchema } = require('../../../../utils/schema');

const OverviewSchema = new mongoose.Schema({
    section:{
        type:Boolean,
        default:false
    },
    backgroundColor:{
        type:String,
        default:"#000000"
    },
    background_image:{
        type:String,
    },
    backgroundStatus:{
        type: Boolean,
        default: false
    },
    imageStatus:{
        type: Boolean,
        default: false
    },
    image:{
        type:String,
    },
    imageAlignment:{
        type:String,
        default:"left"
    },
    DesignType: [
        {
            type: Number,
            enum: [1,2,3,4],
            default: 1
        }
    ],
    sideImage:{
        type:String,
    },
    Heading:{
        type:Boolean,
        default:false
    },
    title: languageSchema,
    description: languageSchema,
    button: {
        type: Boolean,
        default: false
    },
    buttonText: languageSchema,
    Link: {
        type: String,
    },
    buttonBgColor: {
        type: String,
    },
    buttonTextColor: {
        type: String,
    },
    buttonAllignment:{
        type: String,
        default:"left"
    },
    active: {
        type: Boolean,
        default: false,
    },
})


const OverviewModel =
  mongoose.models.OverviewModel ||
  mongoose.model("OverviewModel", OverviewSchema, "overview_lists");
module.exports = { OverviewModel };