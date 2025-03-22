const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const { PoojaMainItemsModel, PoojaSubItemsModel } = require("../../models/yugrishiPoojaCenter/items");
const ErrorHandler = require("../../utils/errorHandler");

// Yugrishi Pooja Main Items Controller Section
const createPoojaMainItems = catchAsyncErrors(async (req, res, next) => {
    const { name, subType, price, content } = req.body;

    const existingPoojaMainItems = await PoojaMainItemsModel.findOne({ name: name });
    if (existingPoojaMainItems) {
        return next(new ErrorHandler("A Yurgishi Pooja Main Items is Already Exists with Provided Name"));
    }

    const poojaMainItem = await PoojaMainItemsModel.create({
        name: name,
        subType: subType,
        price: price,
        content: content ? JSON.parse(content) : undefined,
    });

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Main Item is Created Successfully",
        poojaMainItem,
    })
})

// Controller To Get Yugrishi Pooja Main Items List
const getPoojaMainItemsList = catchAsyncErrors(async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;
    let query = {};
    if (req.query.field && req.query.text) {
        const field = req.query.field;
        query[field] = { $regex: req.query.text, $options: "i" };
    }

    if (req.query.subType === "yes") {
        query.subType = req.query.subType;
    }
    if (req.query.active) {
        query.active = req.query.active === "true";
    }

    let poojaMainItemsList;
    if (req.query.exportData === "true") {
        poojaMainItemsList = await PoojaMainItemsModel.find(query);
    } else {
        poojaMainItemsList = await PoojaMainItemsModel.find(query)
            .limit(limit).skip(skip).sort({ createdAt: -1 });
    }
    const totalCount = await PoojaMainItemsModel.find(query).countDocuments();

    if (!poojaMainItemsList) {
        return next(
            new ErrorHandler("No Yugrishi Pooja Main Item List are Found or Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All Yugrishi Pooja Main Items List is Fetched Successfully",
        poojaMainItemsList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalPoojaMainItems: totalCount,
    });
});

// Controller To Get the Single Yugrishi Pooja Main Item
const getSinglePoojaMainItem = catchAsyncErrors(async (req, res, next) => {
    const mainItemId = req.params.mainItemId;
    const existingPoojaMainItem = await PoojaMainItemsModel.findById(mainItemId).lean();

    if (!existingPoojaMainItem) {
        return new ErrorHandler("Yugrishi Pooja Main Item Doesn't Existing or Found", 404);
    }

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Main Item is Fetched Successfully",
        poojaMainItemData: existingPoojaMainItem,
    });
});

//Controller To Update Yugrishi Pooja Main Item
const updatePoojaMainItem = catchAsyncErrors(async (req, res, next) => {
    const mainItemId = req.params.mainItemId;
    let {
        name,
        subType,
        price,
        content,
        active,
    } = req.body;

    // Fetch the existing Pooja Main Item
    const existingPoojaMainItem = await PoojaMainItemsModel.findById(mainItemId);
    if (!existingPoojaMainItem) {
        return next(new ErrorHandler("Main Item is Not Found", 400));
    }

    // Update Pooja Main Item Detials 
    if (name) existingPoojaMainItem.name = name;
    if (subType) existingPoojaMainItem.subType = subType;
    if (price) existingPoojaMainItem.price = price;
    if (content) existingPoojaMainItem.content = JSON.parse(content);
    if (active !== null && active !== undefined) existingPoojaMainItem.active = active;

    await existingPoojaMainItem.save();

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Main Item is Updated Successfully",
        existingPoojaMainItem,
    });
});


// Yugrishi Pooja Sub Items Controller Section
const createPoojaSubItems = catchAsyncErrors(async (req, res, next) => {
    let { name, mainItems, price, content } = req.body;

    // if (mainItems != undefined) {
    //     if (mainItems) {
    //         mainItems = mainItems?.split(",").filter(Boolean);
    //     } else {
    //         mainItems = [];
    //     }
    // }

    const existingPoojaSubItems = await PoojaSubItemsModel.findOne({ name: name });
    if (existingPoojaSubItems) {
        return next(new ErrorHandler("A Yurgishi Pooja Sub Items is Already Exists with Provided Name"));
    }

    const poojaSubItem = await PoojaSubItemsModel.create({
        name: name,
        mainItems: mainItems,
        price: price,
        content: content ? JSON.parse(content) : undefined,
    });

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Sub Item is Created Successfully",
        poojaSubItem,
    })
})

// Controller To Get Yugrishi Pooja Main Items List
const getPoojaSubItemsList = catchAsyncErrors(async (req, res, next) => {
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

    let poojaSubItemsList;
    if (req.query.exportData === "true") {
        poojaSubItemsList = await PoojaSubItemsModel.find(query).populate({ path: "mainItems" });
    } else {
        poojaSubItemsList = await PoojaSubItemsModel.find(query).populate({ path: "mainItems" })
            .limit(limit).skip(skip).sort({ createdAt: -1 });
    }
    const totalCount = await PoojaSubItemsModel.find(query).countDocuments();

    if (!poojaSubItemsList) {
        return next(
            new ErrorHandler("No Yugrishi Pooja Sub Item List are Found or Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All Yugrishi Pooja Sub Items List is Fetched Successfully",
        poojaSubItemsList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalPoojaSubItems: totalCount,
    });
});

// Controller To Get the Single Yugrishi Pooja Sub Item
const getSinglePoojaSubItem = catchAsyncErrors(async (req, res, next) => {
    const subItemId = req.params.subItemId;
    const existingPoojaSubItem = await PoojaSubItemsModel.findById(subItemId).lean().populate({ path: "mainItems" });

    if (!existingPoojaSubItem) {
        return new ErrorHandler("Yugrishi Pooja Sub Item Doesn't Existing or Found", 404);
    }

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Sub Item is Fetched Successfully",
        poojaSubItemData: existingPoojaSubItem,
    });
});

//Controller To Update Yugrishi Pooja Sub Item
const updatePoojaSubItem = catchAsyncErrors(async (req, res, next) => {
    const subItemId = req.params.subItemId;
    let {
        name,
        mainItems,
        price,
        content,
        active,
    } = req.body;



    // Fetch the existing Pooja Sub Item
    const existingPoojaSubItem = await PoojaSubItemsModel.findById(subItemId);
    if (!existingPoojaSubItem) {
        return next(new ErrorHandler("Sub Item is Not Found", 400));
    }

    // if (mainItems != undefined) {
    //     if (mainItems) {
    //         mainItems = mainItems?.split(",").filter(Boolean);
    //     } else {
    //         mainItems = []
    //     }
    // }

    // Update Pooja Sub Item Detials 
    if (name) existingPoojaSubItem.name = name;
    if (mainItems) existingPoojaSubItem.mainItems = mainItems;
    if (price) existingPoojaSubItem.price = price;
    if (content) existingPoojaSubItem.content = JSON.parse(content);
    if (active !== null && active !== undefined) existingPoojaSubItem.active = active;

    await existingPoojaSubItem.save();

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Sub Item is Updated Successfully",
        existingPoojaSubItem,
    });
});


// Get Sub Items Based on the Selected Main Item for Creation of Pooja List
const getSubItemsBasedOnMainItems = catchAsyncErrors(async (req, res, next) => {
    const { mainItems } = req.body;

    if (!mainItems || !Array.isArray(mainItems) || mainItems.length === 0) {
        return res.status(200).json({
            success: true,
            message: "Sub Items List are Fetched Successfully",
            poojaSubItemsList: [],
        });
    }

    const mainItemsData = await PoojaMainItemsModel.find({ _id: { $in: mainItems } });

    // Create a map for quick lookup of mainItem titles by ID
    const mainItemTitleMap = mainItemsData.reduce((acc, mainItem) => {
        acc[mainItem._id.toString()] = mainItem.name;
        return acc;
    }, {});

    // Fetch sub-items that contain any of the requested mainItems
    const subItemsHavingMainItems = await PoojaSubItemsModel.find({
        mainItems: { $in: mainItems },
        active: true,
    });


    // Format the response by mapping each sub-item to its respective main item title(s)
    const formattedResponse = subItemsHavingMainItems.flatMap(subItem =>
        mainItems
            .filter(mainItemId => subItem.mainItems.includes(mainItemId))
            .map(mainItemId => ({
                _id: subItem._id,
                name: `(${mainItemTitleMap[mainItemId]}) ${subItem.name}`
            }))
    );

    res.status(200).json({
        success: true,
        message: "Sub Items List are Fetched Successfully",
        poojaSubItemsList: formattedResponse,
    })
})

module.exports = {
    createPoojaMainItems,
    getPoojaMainItemsList,
    getSinglePoojaMainItem,
    updatePoojaMainItem,
    createPoojaSubItems,
    getPoojaSubItemsList,
    getSinglePoojaSubItem,
    updatePoojaSubItem,
    getSubItemsBasedOnMainItems,
}