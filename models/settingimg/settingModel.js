const mongoose = require("mongoose")
const { languageSchema } = require("../../utils/schema");

const settingImage = new mongoose.Schema({
    img:{
        dark_logo:{type: String},
        light_logo:{type: String },
        fav_icon:{ type: String },
        advertisement_image: {type:String},
        donation: {type:String},
    },
    general : {
        copyright:{type: String },
    }, 
    app:{
        play_store_link:{type: String},
        app_store_link:{type: String },
        spotify_link:{type: String },
        soundcloud_link:{type: String },
    }, 
    social_links : {
        facebook:{type: String},
        instagram:{type: String },
        youtube:{type: String },
        x:{type: String}
    },
    seo:{
        metaTitle: {type:String},
        metaDescription: {type:String},
        metaKeyword: {type:String},
    },
    contactUs:{
        shortDescription: languageSchema,
        address: languageSchema,
        contact: { type: String},
        eMail: { type: String}
    },
});

const SettingImage = 
    mongoose.models.settingimage ||
    mongoose.model("settingimage", settingImage);
module.exports = SettingImage;