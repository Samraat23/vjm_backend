const mongoose = require("mongoose")

const settingImage = new mongoose.Schema({
    main_logo:{
        logo:{ type: String },
        link:{ type: String },
    },
    google:{
        logo: { type: String },
        link: { type: String },
    },
    apple:{
        logo: { type: String },
        link: { type: String },
    },
    facebook:{
        logo: { type: String },
        link: { type: String },
    },
    instagram:{
        logo: { type: String },
        link: { type: String },
    },
    youtube:{
        logo: { type: String },
        link: { type: String },
    },
    x:{
        logo: { type: String },
        link: { type: String },
    }
});

const SettingImage = 
    mongoose.models.settingimage ||
    mongoose.model("settingimage", settingImage);
module.exports = SettingImage;