const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const PoojaEventModel = require("../../models/yugrishi_pooja_center/event");
const { generateImageUrl } = require("../../utils/configUtils/generateFullURL");
const ErrorHandler = require("../../utils/errorHandler");

// Yugrishi Pooja Event Controller Section
exports.createPoojaEvent = catchAsyncErrors(async (req, res, next) => {
    const { title, sequence, pooja, dateTime, content } = req.body;

    const eventDateTime = new Date(Number(dateTime));
    // Check if an event with the same pooja ID and exact dateTime already exists
    const existingPoojaEvent = await PoojaEventModel.findOne({ pooja, dateTime: eventDateTime });

    if (existingPoojaEvent) {
        return next(new ErrorHandler("A Yugrishi Pooja Event already exists with the same date and time for this Pooja ID"));
    }

    let deskBannerImgURL;
    let mobBannerImgURL;
    let thumbnailImgURL;
    if (req.files) {
        const {
            desk_banner_image,
            mob_banner_image,
            thumbnail_image,
        } = req.files;

        if (desk_banner_image) {
            deskBannerImgURL = `/images/${desk_banner_image[0]?.filename}`;
        }
        if (mob_banner_image) {
            mobBannerImgURL = `/images/${mob_banner_image[0]?.filename}`;
        }
        if (thumbnail_image) {
            thumbnailImgURL = `/images/${thumbnail_image[0]?.filename}`;
        }
    }

    const poojaEvent = await PoojaEventModel.create({
        title: title,
        sequence: sequence,
        dateTime: new Date(Number(dateTime)),
        pooja: pooja,
        desk_banner_image: deskBannerImgURL,
        mob_banner_image: mobBannerImgURL,
        thumbnail_image: thumbnailImgURL,
        content: content ? JSON.parse(content) : undefined,
    });

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Event is Created Successfully",
        poojaEvent,
    })
})

// Controller To Get Yugrishi Pooja Event Items List
exports.getPoojaEventList = catchAsyncErrors(async (req, res, next) => {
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



    let poojaEventList;
    if (req.query.exportData === "true") {
        poojaEventList = await PoojaEventModel.find(query).populate({ path: "pooja" });
    } else {
        poojaEventList = await PoojaEventModel.find(query).populate({ path: "pooja" })
            .limit(limit).skip(skip).sort({ createdAt: -1 });
    }
    const totalCount = await PoojaEventModel.find(query).countDocuments();

    if (!poojaEventList) {
        return next(
            new ErrorHandler("No Yugrishi Pooja Event List are Found or Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All Yugrishi Pooja Event List is Fetched Successfully",
        poojaEventList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalPoojaEvents: totalCount,
    });
});

// Controller To Get the Single Yugrishi Pooja Event
exports.getSinglePoojaEvent = catchAsyncErrors(async (req, res, next) => {
    const eventId = req.params.eventId;
    let existingPoojaEvent = await PoojaEventModel.findById(eventId).lean().populate({ path: "pooja" });

    if (!existingPoojaEvent) {
        return new ErrorHandler("Yugrishi Pooja Event Doesn't Existing or Found", 404);
    }
    if (existingPoojaEvent) {
        existingPoojaEvent.desk_banner_image = generateImageUrl(existingPoojaEvent.desk_banner_image);
        existingPoojaEvent.mob_banner_image = generateImageUrl(existingPoojaEvent.mob_banner_image);
        existingPoojaEvent.thumbnail_image = generateImageUrl(existingPoojaEvent.thumbnail_image);
    }

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Event is Fetched Successfully",
        poojaEventData: existingPoojaEvent,
    });
});

//Controller To Update Yugrishi Pooja Event
exports.updatePoojaEvent = catchAsyncErrors(async (req, res, next) => {
    const eventId = req.params.eventId;
    let { title, sequence, pooja, dateTime, content, active } = req.body;


    const eventDateTime = new Date(Number(dateTime));
    // Check if an event with the same pooja ID and exact dateTime already exists
    const existingPoojaEventData = await PoojaEventModel.findOne({ pooja, dateTime: eventDateTime, _id: { $ne: eventId } });

    if (existingPoojaEventData) {
        return next(new ErrorHandler("A Yugrishi Pooja Event already exists with the same date and time for this Pooja ID"));
    }

    // Fetch the existing Pooja Event
    const existingPoojaEvent = await PoojaEventModel.findById(eventId);
    if (!existingPoojaEvent) {
        return next(new ErrorHandler("Pooja Event is Not Found", 400));
    }

    // Update Pooja Main Item Detials 
    if (title) existingPoojaEvent.title = title;
    if (sequence) existingPoojaEvent.sequence = sequence;
    if (pooja) existingPoojaEvent.pooja = pooja;
    if (dateTime) existingPoojaEvent.dateTime = new Date(Number(dateTime));
    if (content) existingPoojaEvent.content = JSON.parse(content);
    if (active !== null && active !== undefined) existingPoojaEvent.active = active;

    if (req.files) {
        const {
            thumbnail_image,
            desk_banner_image,
            mob_banner_image,
        } = req.files;
        if (thumbnail_image) {
            existingPoojaEvent.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
        }
        if (desk_banner_image) {
            existingPoojaEvent.desk_banner_image = `/images/${desk_banner_image[0]?.filename}`;
        }
        if (mob_banner_image) {
            existingPoojaEvent.mob_banner_image = `/images/${mob_banner_image[0]?.filename}`;
        }
    }

    await existingPoojaEvent.save();

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Event is Updated Successfully",
        existingPoojaEvent,
    });
});