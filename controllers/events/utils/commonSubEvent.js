const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { commonSubEventModel } = require("../../../models/events/utils/commonSubEvent");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");


//Controller to Create the Common Sub Event
const createCommonSubEvent = catchAsyncErrors(async (req, res, next) => {

    let {
        name,
        sequence,
        eventId,
        active,
        content
    } = req.body;

    let thumbnailImageURL;

    if (req.files) {
        const { thumbnailImage } = req.files;

        if (thumbnailImage) {
            thumbnailImageURL = thumbnailImage[0]?.key;
        }
    }

    const existingCommonSubEvent = await commonSubEventModel.findOne({
        name: name,
    });
    if (existingCommonSubEvent) {
        return next(
            new ErrorHandler(
                "Common Sub Event is Already Exists with Provided Name"
            )
        );
    }

    const commonSubEvent = await commonSubEventModel.create({
        name: name,
        sequence: sequence,
        thumbnailImage: thumbnailImageURL,
        eventId: eventId,
        active: active,
        content: content && JSON.parse(content),
    });

    res.status(200).json({
        success: true,
        commonSubEvent,
        message: "Common Sub Event is Created Successfully",
    });
});


// Controller To Get Common Sub Event List
const getCommonSubEventList = catchAsyncErrors(async (req, res, next) => {
    console.log("I am Comming")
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

    let commonSubEventList;
    if (req.query.exportData === "true") {
        commonSubEventList = await commonSubEventModel.find(query).sort({ createdAt: -1 });
    } else {
        commonSubEventList = await commonSubEventModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }
    const totalCount = await commonSubEventModel.find(query).countDocuments();

    if (!commonSubEventList) {
        return next(
            new ErrorHandler("No Common Sub Event List are Found or Fetched", 400)
        );
    }

    for (let commonSubEventData of commonSubEventList) {
        if (commonSubEventData?.thumbnailImage) {
            commonSubEventData.thumbnailImage = await getFullS3Url(commonSubEventData.thumbnailImage);
        }
    }

    res.status(200).json({
        success: true,
        message: "All Common Sub Event List is Fetched Successfully",
        commonSubEventList: commonSubEventList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalCommonSubEvents: totalCount,
    });
});


// Controller To Get Single Common Sub Event
const getSingleCommonSubEvent = catchAsyncErrors(async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const commonId = req.params.commonId;

    let existingCommonSubEvent = await commonSubEventModel.findById(commonId).lean();

    if (!existingCommonSubEvent) {
        return next(new ErrorHandler(
            "Common Sub Event Doesn't Exist or Found",
            404
        ));
    }

    if (existingCommonSubEvent?.thumbnailImage) {
        existingCommonSubEvent.thumbnailImage = await getFullS3Url(existingCommonSubEvent.thumbnailImage);
    }

    res.status(200).json({
        success: true,
        message: "Common Sub Event is Fetched Successfully",
        commonSubEventData: existingCommonSubEvent,
    });
});


//Controller To Update Common Sub Event
const updateCommonSubEvent = catchAsyncErrors(async (req, res, next) => {
    const commonId = req.params.commonId;
    let {
        name,
        sequence,
        eventId,
        active,
        content
    } = req.body;

    const existingCommonSubEvent = await commonSubEventModel.findById(commonId);
    if (!existingCommonSubEvent) {
        return next(new ErrorHandler("Existing Common Sub Event is Not Found", 400));
    }

    // Handle file upload if exists
    let thumbnailImageURL = existingCommonSubEvent.thumbnailImage;
    if (req.files) {
        const { thumbnailImage } = req.files;
        if (thumbnailImage) {
            thumbnailImageURL = thumbnailImage[0]?.key;
        }
    }

    // Update Common Sub Event Details
    if (name) existingCommonSubEvent.name = name;
    if (sequence) existingCommonSubEvent.sequence = sequence;
    if (eventId) existingCommonSubEvent.eventId = eventId;
    if (active !== null && active !== undefined)
        existingCommonSubEvent.active = active;
    if (thumbnailImageURL) existingCommonSubEvent.thumbnailImage = thumbnailImageURL;
    if (content) existingCommonSubEvent.content = JSON.parse(content);

    await existingCommonSubEvent.save();

    res.status(200).json({
        success: true,
        message: "Common Sub Event is Updated Successfully",
        commonSubEvent: existingCommonSubEvent,
    });
});

module.exports = {
    createCommonSubEvent,
    getCommonSubEventList,
    getSingleCommonSubEvent,
    updateCommonSubEvent,
};