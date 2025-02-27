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
        contactUs,
    } = req.body;

    console.log("data was come", req.body)

    if (img) { img = JSON.parse(img); }
    if (general) { general = JSON.parse(general);}
    if (app) { app = JSON.parse(app);}
    if (social_links) { social_links = JSON.parse(social_links);}
    if (seo) { seo = JSON.parse(seo);}
    if (contactUs) { contactUs = JSON.parse(contactUs);}

    const allImages = {
        dark_logo: cleanPathURL(img?.dark_logo),
        light_logo: cleanPathURL(img?.light_logo),
        fav_icon: cleanPathURL(img?.fav_icon),
        advertisement_image: cleanPathURL(img?.advertisement_image),
        donation: cleanPathURL(img?.donation),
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
                spotify_link: app?.spotify_link,
                soundcloud_link: app?.soundcloud_link,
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
            contactUs: {
                shortDescription: contactUs?.shortDescription,
                address: contactUs?.address,
                contact: contactUs?.contact,
                eMail: contactUs?.eMail,
            }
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
        if (setting.img.advertisement_image) {
            setting.img.advertisement_image = `${url}public${setting.img.advertisement_image}`;
        }
        if (setting.img.donation) {
            setting.img.donation = `${url}public${setting.img.donation}`;
        }
    }
    

    res.status(200).json({
        success: true,
        message: "Settings Retrieved Successfully",
        data: setting,
    });
});

exports.getSettingForUser = catchAsyncErrors(async (req, res, next) => {
    
    const url = process.env.SERVER_URL;
    const language = req.query.selectedLanguage || "en"; 
    const setting = await Setting.findOne({});
    if (!setting) {
        return next(
            new ErrorHandler("NO Publication Ebook Config is Found or Fetched", 404)
          );
    }

    const fav_icon = setting.img?.fav_icon
    ? `${url}public${setting.img?.fav_icon}`
    : null;
    const light_logo = setting.img?.light_logo
    ? `${url}public${setting.img?.light_logo}`
    : null;
    const dark_logo = setting.img?.dark_logo
    ? `${url}public${setting.img?.dark_logo}`
    : null;
    const donation = setting.img?.donation
    ? `${url}public${setting.img?.donation}`
    : null;

    const formattedData = {
        img:{
            fav_icon,
            light_logo,
            dark_logo,
            donation,
        },
        general:{
            copyright :setting?.general?.copyright,
        },
        app:{
            play_store_link: setting?.app?.play_store_link,
            app_store_link: setting?.app?.app_store_link,
            spotify_link: setting?.app?.spotify_link,
            soundcloud_link: setting?.app?.soundcloud_link,
        },
        social_links: {
            facebook: setting?.social_links?.facebook,
            instagram: setting?.social_links?.instagram,
            youtube: setting?.social_links?.youtube,
            x: setting?.social_links?.x,
        },
        seo: {
            metaTitle: setting?.seo?.metaTitle,
            metaDescription: setting?.seo?.metaDescription,
            metaKeyword: setting?.seo?.metaKeyword,
        },
        contactUs: {
            shortDescription: setting?.contactUs?.shortDescription[language],
            address: setting?.contactUs?.address[language],
            contact: setting?.contactUs?.contact,
            eMail: setting?.contactUs?.eMail,
        }
    };

    res.status(200).json({
        success: true,
        message: "Setting Data is Fetched Successfully",
        data: formattedData, // Simplified structure returned
    });

})
