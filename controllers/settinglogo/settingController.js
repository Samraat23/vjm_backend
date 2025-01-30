const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const Setting = require("../../models/settingimg/settingModel");


const getFilePath = (req, field) => req.files?.[field]?.[0]?.filename ? `/images/${req.files[field][0].filename}` : undefined;


exports.createOrUpdateSetting = catchAsyncErrors(async (req, res, next) => {
    console.log("Uploadedanvjn:", req.body);
    console.log("Uploadedanvjn:", req.files);

    const {
        main_logo_link,
        google_link,
        apple_link,
        facebook_link,
        instagram_link,
        youtube_link,
        x_link,
    } = req.body;


    const updateData = {};


    const fileFields = ["main_logo", "google", "apple", "facebook", "instagram", "youtube", "x"];
    fileFields.forEach(field => {
        const filePath = getFilePath(req, field);
        if (filePath) updateData[`${field}.logo`] = filePath;
    });


    const linkFields = { main_logo_link, google_link, apple_link, facebook_link, instagram_link, youtube_link, x_link };
    Object.keys(linkFields).forEach(field => {
        if (linkFields[field]) updateData[`${field.replace("_link", "")}.link`] = linkFields[field];
    });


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
        main_logo: { logo: formatImagePath(setting.main_logo?.logo), link: setting.main_logo?.link || null },
        google: { logo: formatImagePath(setting.google?.logo), link: setting.google?.link || null },
        apple: { logo: formatImagePath(setting.apple?.logo), link: setting.apple?.link || null },
        facebook: { logo: formatImagePath(setting.facebook?.logo), link: setting.facebook?.link || null },
        instagram: { logo: formatImagePath(setting.instagram?.logo), link: setting.instagram?.link || null },
        youtube: { logo: formatImagePath(setting.youtube?.logo), link: setting.youtube?.link || null },
        x: { logo: formatImagePath(setting.x?.logo), link: setting.x?.link || null },
    };

    res.status(200).json({
        success: true,
        message: "Settings Retrieved Successfully",
        setting: formattedSetting,
    });
});
