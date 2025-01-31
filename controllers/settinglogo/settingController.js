const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const Setting = require("../../models/settingimg/settingModel");


const getFilePath = (req, field) => req.files?.[field]?.[0]?.filename ? `/images/${req.files[field][0].filename}` : undefined;


exports.createOrUpdateSetting = catchAsyncErrors(async (req, res, next) => {
    const {
        copyright,
        play_store_link,
        app_store_link,
        facebook,
        instagram,
        youtube,
        x,
    } = req.body;

    console.log("request data", req.body)

    const updateData = {};

    // Handling file uploads
    const fileFields = ["dark_logo", "light_logo", "fav_icon"];
    fileFields.forEach(field => {
        const filePath = getFilePath(req, field);
        if (filePath) updateData[`general.${field}`] = filePath; // Correctly updating path
    });

    // Handling text/link updates
    const linkFields = { copyright, play_store_link, app_store_link, facebook, instagram, youtube, x };
    Object.keys(linkFields).forEach(field => {
        if (linkFields[field]) {
            if (["play_store_link", "app_store_link"].includes(field)) {
                updateData[`app.${field}`] = linkFields[field];
            } else if (["facebook", "instagram", "youtube", "x"].includes(field)) {
                updateData[`social_links.${field.replace("_link", "")}`] = linkFields[field];
            } else {
                updateData[`general.${field}`] = linkFields[field];
            }
        }
    });

    console.log("updateData", updateData)

    const updatedSetting = await Setting.findOneAndUpdate(
        {},
        { $set: updateData },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
        success: true,
        message: "Settings Updated Successfully",
        setting: updatedSetting,
    });
});


exports.getSetting = catchAsyncErrors(async (req, res, next) => {
    const baseURL = process.env.SERVER_URL;

    // Fetch the existing setting
    const setting = await Setting.findOne({});
    if (!setting) {
        return res.status(404).json({ success: false, message: "No Settings Found" });
    }

    const formatImagePath = (path) => (path ? `${baseURL}/public${path}` : null);

    const formattedSetting = {
        general: {
            dark_logo: formatImagePath(setting.general?.dark_logo),
            light_logo: formatImagePath(setting.general?.light_logo),
            fav_icon: formatImagePath(setting.general?.fav_icon),
            copyright: setting.general?.copyright || null,
        },
        app: {
            play_store_link: setting.app?.play_store_link || null,
            app_store_link: setting.app?.app_store_link || null,
        },
        social_links: {
            facebook: setting.social_links?.facebook || null,
            instagram: setting.social_links?.instagram || null,
            youtube: setting.social_links?.youtube || null,
            x: setting.social_links?.x || null,
        },
    };

    res.status(200).json({
        success: true,
        message: "Settings Retrieved Successfully",
        setting: formattedSetting,
    });
});
