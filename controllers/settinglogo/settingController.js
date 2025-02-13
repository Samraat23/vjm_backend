const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const Setting = require("../../models/settingimg/settingModel");
const { cleanPathURL } = require("../../utils/configUtils/cleanPathURL");


exports.createOrUpdateSetting = catchAsyncErrors(async (req, res, next) => {
    let {
        img,
        general,
        app,
        social_links,
        seo,
    } = req.body;

    if (img) { img = JSON.parse(img); }
    if (general) { general = JSON.parse(general);}
    if (app) { app = JSON.parse(app);}
    if (social_links) { social_links = JSON.parse(social_links);}
    if (seo) { seo = JSON.parse(seo);}

    const allImages = {
        dark_logo: cleanPathURL(img?.dark_logo),
        light_logo: cleanPathURL(img?.light_logo),
        fav_icon: cleanPathURL(img?.fav_icon),
        addImage: cleanPathURL(img?.addImage),
    }

    
    const updatedSetting = await Setting.findOneAndUpdate(
        {},
        { $set: {
            img: allImages,
            general : {
                copyright: general?.copyright,
            },
            app:{
                play_store_link: app?.play_store_link,
                app_store_link: app?.app_store_link,
            },
            social_links : {
                facebook: social_links?.facebook,
                instagram: social_links?.instagram,
                youtube: social_links?.youtube,
                x: social_links?.x,
            },
            seo:{
                metaTitle: seo.metaTitle,
                metaDescription: seo?.metaDescription,
                metaKeyword: seo?.metaKeyword,
            },
        } 
    },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
        success: true,
        message: "Settings Updated Successfully",
        setting: updatedSetting,
    });
});


exports.getSetting = catchAsyncErrors(async (req, res, next) => {
    console.log("start 1")
    const url = process.env.SERVER_URL;

    // Fetch the existing setting
    const setting = await Setting.findOne({});
    if (!setting) {
        return res.status(404).json({ success: false, message: "No Settings Found" });
    }


    if (setting.img) {
        if (setting.img.dark_logo) {
            setting.img.dark_logo = `${url}public${setting.img.dark_logo}`;
        }
        if (setting.img.light_logo) {
            setting.img.light_logo = `${url}public${setting.img.light_logo}`;
        }
        if (setting.img.fav_icon) {
            setting.img.fav_icon = `${url}public${setting.img.fav_icon}`;
        }
        if (setting.img.addImage) {
            setting.img.addImage = `${url}public${setting.img.addImage}`;
        }
    }

    console.log("start 1")
    

    res.status(200).json({
        success: true,
        message: "Settings Retrieved Successfully",
        data: setting,
    });
});
