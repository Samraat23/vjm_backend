

const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const JeevanSanchetnaModel = require("../../../models/publication/jeevansanchetna/jeevenSanchetna");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createJeevanSanchetnaList = catchAsyncErrors(async (req, res, next) => {
    let {
        web,
        app,
        name,
        mrp,
        selling_price,
        active,
    } = req.body

    let thumbnailImgURL;

    if (req.files) {
        const { thumbnail_image } = req.files
        if (thumbnail_image) {
            thumbnailImgURL = `/images/${thumbnail_image[0]?.filename}`
        }
    }

    const jeevanSanchetnaData = await JeevanSanchetnaModel.create({
        web: web ? JSON.parse(web) : undefined,
        app: app ? JSON.parse(app) : undefined,
        name,
        mrp,
        selling_price,
        active,
        thumbnail_image: thumbnailImgURL,
    })

    res.status(200).json({
        success: true,
        message: "Jeevan Sanchetna Magazine is Created Successfully",
        jeevanSanchetna: jeevanSanchetnaData
    })
})

exports.getAllJeevanSanchetnaList = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const skip = (page - 1) * limit;

    let query = {};
    if (req.query.field && req.query.text) {
        const field = req.query.field;
        query[field] = { $regex: req.query.text, $options: "i" };
    }

    if (req.query.active) {
        query.active = req.query.active === "true";
    }

    let jeevanSanchetnaList;
    if (req.query.exportData === "true") {
        jeevanSanchetnaList = await JeevanSanchetnaModel.find(query);
    } else {
        jeevanSanchetnaList = await JeevanSanchetnaModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }

    const totalCount = await JeevanSanchetnaModel.find(query).countDocuments();

    if (!jeevanSanchetnaList) {
        return next(new ErrorHandler("No Jeevan Sanchetna List Are Found To Fetched", 400));
    }

    for (let jeevanSanchetna of jeevanSanchetnaList) {
        if (jeevanSanchetna.thumbnail_image) {
            jeevanSanchetna.thumbnail_image = `${url}public${jeevanSanchetna.thumbnail_image}`
        }
    }

    res.status(200).json({
        success: true,
        message: "All Jeevan Sanchetna List Fetched Successfully",
        jeevanSanchetnaList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalJeevanSanchetnaCount: totalCount,
    })
})

exports.getSingleJeevanSanchetna = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const jeevanId = req.params.jeevanId;

    const existingJeevanSanchetna = await JeevanSanchetnaModel.findById(jeevanId).lean();

    if (!existingJeevanSanchetna) {
        return new ErrorHandler("Wisdom Publication Jeevan Sanchetna Doesn't Existing or Found", 404);
    }

    if (existingJeevanSanchetna) {
        existingJeevanSanchetna.thumbnail_image
            ? (existingJeevanSanchetna.thumbnail_image = `${url}public${existingJeevanSanchetna?.thumbnail_image}`)
            : existingJeevanSanchetna?.thumbnail_image;
    }

    res.status(200).json({
        success: true,
        message: "Wisdom Publication Jeevan Sanchetna is Fetched Successfully",
        jeevanSanchetnaData: existingJeevanSanchetna,
    })

})

exports.updateJeevanSanchetnaList = catchAsyncErrors(async (req, res, next) => {
    const jeevanId = req.params.jeevanId;
    let { web, app, name, mrp, selling_price, active } = req.body;

    const existingJeevanSanchetna = await JeevanSanchetnaModel.findById(jeevanId);
    if (!existingJeevanSanchetna) {
        return next(new ErrorHandler("Wisdom Publication Enews is Not Found", 400));
    }

    if (active === "true") {
        // Deactivate all other records except the one being updated
        await JeevanSanchetnaModel.updateMany(
            { _id: { $ne: jeevanId } },
            { $set: { active: "false" } }
        );
        existingJeevanSanchetna.active = "true";
    } else if (active === "false") {
        existingJeevanSanchetna.active = "false";
    }

    // Update other fields only when active is false or normal updates
    if (name) existingJeevanSanchetna.name = name;
    if (mrp) existingJeevanSanchetna.mrp = mrp;
    if (selling_price) existingJeevanSanchetna.selling_price = selling_price;
    if (web) existingJeevanSanchetna.web = JSON.parse(web);
    if (app) existingJeevanSanchetna.app = JSON.parse(app);

    if (req.files) {
        const { thumbnail_image } = req.files;
        if (thumbnail_image) {
            existingJeevanSanchetna.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
        }
    }

    // Save updated JeevanSanchetna
    await existingJeevanSanchetna.save();

    res.status(200).json({
        success: true,
        message: "Wisdom Publication Jeevan Sanchetna is Updated Successfully",
        existingJeevanSanchetna,
    });
});


exports.getSingleJeevanSanchetnaForUser = catchAsyncErrors(async (req, res, next) => {
    const type = req.query.type || "web";
    const url = process.env.SERVER_URL;
    const selectedLanguage = req.query.selectedLanguage || "en";

    const generateImageUrl = (imgPath) => imgPath ? `${url}public${imgPath}` : null;

    const jeevanSanchetnaData = await JeevanSanchetnaModel.findOne({ active: true, [`${type}.active`]: true }).sort({ createdAt: -1 })
    if (!jeevanSanchetnaData) {
        return next(new ErrorHandler("No Wisdom Publication Jeevan Sanchetna Found or Fetched", 404));
    }

    let formattedData = {};

    if (type === "web") {
        formattedData = {
            name: jeevanSanchetnaData?.name,
            mrp: jeevanSanchetnaData?.mrp,
            selling_price: jeevanSanchetnaData?.selling_price,
            thumbnail_image: generateImageUrl(jeevanSanchetnaData?.thumbnail_image),
            web: {
                active: jeevanSanchetnaData?.web?.active,
                title: jeevanSanchetnaData.web.title?.[selectedLanguage] || '',
                description: jeevanSanchetnaData.web.description?.[selectedLanguage] || '',
                shortDescription: jeevanSanchetnaData?.web?.shortDescription?.[selectedLanguage] || '',
                button_text: jeevanSanchetnaData?.web?.button_text?.[selectedLanguage] || '',
            },
        }
    } else if (type === "app") {
        formattedData = {
            name: jeevanSanchetnaData?.name,
            mrp: jeevanSanchetnaData?.mrp,
            selling_price: jeevanSanchetnaData?.selling_price,
            thumbnail_image: generateImageUrl(jeevanSanchetnaData?.thumbnail_image),
            app: {
                active: jeevanSanchetnaData?.app?.active,
                title: jeevanSanchetnaData.app.title?.[selectedLanguage] || '',
                description: jeevanSanchetnaData.app.description?.[selectedLanguage] || '',
                shortDescription: jeevanSanchetnaData?.app?.shortDescription?.[selectedLanguage] || '',
                button_text: jeevanSanchetnaData?.app?.button_text?.[selectedLanguage] || '',
            },
        }
    }

    res.status(200).json({
        success: true,
        message: "Wisdom Publication Jeevan Sanchetna Data is Fetched Successfully",
        jeevanData: formattedData,
    })
})