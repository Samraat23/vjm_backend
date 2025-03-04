const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const PoojaCategoryModel = require("../../models/yugrishi_pooja_center/category");
const ErrorHandler = require("../../utils/errorHandler");

// Yugrishi Pooja Category API's
exports.createPoojaCategory = catchAsyncErrors(async (req, res, next) => {
    let {
        name,
        sequence,
        type,
        tags,
        web,
        app,
    } = req.body;

    if (tags !== undefined) {
        if (tags) {
            tags = tags?.split(",").filter(Boolean);
        } else {
            console.log("")
            tags = [];
        }
    }


    const existingPoojaCategory = await PoojaCategoryModel.findOne({
        name: name,
    });
    if (existingPoojaCategory) {
        return next(
            new ErrorHandler(
                "Yugrishi Pooja Category is Already Exists with Provided Name or Slug"
            )
        );
    }

    const poojaCategory = await PoojaCategoryModel.create({
        name: name,
        tags: tags,
        type: type,
        web: web && JSON.parse(web),
        app: app && JSON.parse(app),
        sequence: sequence,
    });

    res.status(200).json({
        success: true,
        poojaCategory,
        message: "Yugrishi Pooja Category is Created Successfully",
    });
});

// Controller To Get Yugrishi Pooja Category
exports.getPoojaCategoryList = catchAsyncErrors(async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    let query = {};
    if (req.query.field && req.query.text) {
        const field = req.query.field;
        query[field] = { $regex: req.query.text, $options: "i" };
    }

    if (req.query.active) {
        query.active = req.query.active === "true";
    }

    let poojaCategoryList;
    if (req.query.exportData === "true") {
        poojaCategoryList = await PoojaCategoryModel.find(query);
    } else {
        poojaCategoryList = await PoojaCategoryModel.find(query)
            .limit(limit).populate({
                path: "tags",
            })
            .skip(skip).sort({ createdAt: -1 });
    }
    const totalCount = await PoojaCategoryModel.find(query).countDocuments();

    if (!poojaCategoryList) {
        return next(
            new ErrorHandler("No Yugrishi Pooja Category are Found or Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All Yugrishi Pooja Category List is Fetched Successfully",
        poojaCategoryList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalPoojaCategory: totalCount,
    });
});

// Controller To Get the Single Yugrishi Pooja Category
exports.getSinglePoojaCategory = catchAsyncErrors(async (req, res, next) => {
    const categoryId = req.params.categoryId;
    const existingCategory = await PoojaCategoryModel.findById(categoryId).lean().populate({
        path: "tags"
    });

    if (!existingCategory) {
        return new ErrorHandler("Yugrishi Pooja Category Doesn't Existing or Found", 404);
    }

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Category is Fetched Successfully",
        categoryData: existingCategory,
    });
});

//Controller To Update Yugrishi Pooja Category
exports.updatePoojaCategory = catchAsyncErrors(async (req, res, next) => {
    const categoryId = req.params.categoryId;
    let {
        name,
        sequence,
        type,
        tags,
        web,
        app,
        active,
    } = req.body;

    if (tags !== undefined) {
        if (tags) {
            tags = tags?.split(",").filter(Boolean);
        } else {
            tags = [];
        }
    }

    // Fetch the existing Category
    const existingCategory = await PoojaCategoryModel.findById(categoryId);
    if (!existingCategory) {
        return next(new ErrorHandler("Category Not Found", 400));
    }

    // Update Category details
    if (name) existingCategory.name = name;
    if (active !== null && active !== undefined) existingCategory.active = active;
    if (type) existingCategory.type = type;
    if (tags) existingCategory.tags = tags;
    if (sequence) existingCategory.sequence = sequence;
    if (web) existingCategory.web = JSON.parse(web);
    if (app) existingCategory.app = JSON.parse(app);

    await existingCategory.save();

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Category is Updated Successfully",
        existingCategory,
    });
});

// Controller To get Yugrishi Pooja Category for the User End
exports.getPoojaCategoryForUser = catchAsyncErrors(async (req, res, next) => {
    const type = req.query.type || "web"; // Default to 'web'
    const selectedLanguage = req.query.selectedLanguage || "en";

    let query = { active: true, [`${type}.active`]: true };

    let poojaCategoryList = await PoojaCategoryModel.find(query);
    const totalCount = await PoojaCategoryModel.countDocuments(query);

    if (!poojaCategoryList || poojaCategoryList.length === 0) {
        return next(new ErrorHandler("No Yugrishi Pooja Categories Found to Fetch", 400));
    }

    const formattedpoojaCategoryList = poojaCategoryList.map((poojaCategory) => {
        const localizedData = poojaCategory[type]
            ? {
                title: poojaCategory[type].title?.[selectedLanguage] || "",
                description: poojaCategory[type].description?.[selectedLanguage] || "",
                shortDescription: poojaCategory[type].shortDescription?.[selectedLanguage] || "",
                active: poojaCategory[type]?.active || false,
            }
            : {};
        const { app, web, ...rest } = poojaCategory._doc;
        return {
            ...rest,
            [type]: localizedData,
        };
    });

    res.status(200).json({
        success: true,
        message: "All Yurgishi Pooja Category List is Fetched Successfully",
        poojaCategoryList: formattedpoojaCategoryList,
        totalPoojaCategory: totalCount,
    });
});

