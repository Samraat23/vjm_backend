const { AnnuallyEvent } = require("../../../../models/events/annually/list")
const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");
const { giftSliderEventModel } = require("../../../../models/events/annually/utils/giftSlider");

//Controller to Create the Gift Slider Event List
const createGiftSliderEvent = catchAsyncErrors(async (req, res, next) => {
    let {
        name,
        sequence,
        eventId,
        active,
        content
    } = req.body;

    let sliderImageURL;

    if (req.files) {
        const { sliderImage } = req.files;

        if (sliderImage) {
            sliderImageURL = sliderImage[0]?.key;
        }
    }

    const existingGiftSliderEvent = await giftSliderEventModel.findOne({
        name: name,
    });
    
    if (existingGiftSliderEvent) {
        return next(
            new ErrorHandler(
                "Gift Slider Event Already Exists with Provided Name"
            )
        );
    }

    const giftSliderEvent = await giftSliderEventModel.create({
        name: name,
        sliderImage: sliderImageURL,
        sequence: sequence,
        eventId: eventId,
        active: active,
        content: content && JSON.parse(content)
    });

    res.status(200).json({
        success: true,
        giftSliderEvent,
        message: "Gift Slider Event List is Created Successfully",
    });
});

// Controller To Get Gift Slider Event List
const getGiftSliderEventList = catchAsyncErrors(async (req, res, next) => {
    console.log("start")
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

    let giftSliderEventList;
    if (req.query.exportData === "true") {
        giftSliderEventList = await giftSliderEventModel.find(query).sort({ createdAt: -1 });
    } else {
        giftSliderEventList = await giftSliderEventModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }
    const totalCount = await giftSliderEventModel.find(query).countDocuments();

    if (!giftSliderEventList) {
        return next(
            new ErrorHandler("No Gift Slider Event List are Found or Fetched", 400)
        );
    }

    for (let sliderData of giftSliderEventList) {
        if (sliderData?.sliderImage) {
            sliderData.sliderImage = await getFullS3Url(sliderData.sliderImage);
        }
    }

    res.status(200).json({
        success: true,
        message: "All Gift Slider Event List is Fetched Successfully",
        giftSliderEventList: giftSliderEventList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalGiftSliderEvents: totalCount,
    });
});

// Controller To Get Single Gift Slider Event
const getSingleGiftSliderEvent = catchAsyncErrors(async (req, res, next) => {
    const sliderId = req.params.sliderId;

    let existingGiftSliderEvent = await giftSliderEventModel.findById(sliderId).lean();

    if (!existingGiftSliderEvent) {
        return next(new ErrorHandler(
            "Gift Slider Event Doesn't Exist or Found",
            404
        ));
    }

    if (existingGiftSliderEvent?.sliderImage) {
        existingGiftSliderEvent.sliderImage = await getFullS3Url(existingGiftSliderEvent.sliderImage);
    }

    res.status(200).json({
        success: true,
        message: "Gift Slider Event is Fetched Successfully",
        giftSliderEventData: existingGiftSliderEvent,
    });
});

//Controller To Update Gift Slider Event
const updateGiftSliderEvent = catchAsyncErrors(async (req, res, next) => {
    const sliderId = req.params.sliderId;
    let {
        name,
        sequence,
        eventId,
        active,
        content
    } = req.body;

    const existingGiftSliderEvent = await giftSliderEventModel.findById(sliderId);
    if (!existingGiftSliderEvent) {
        return next(new ErrorHandler("Existing Gift Slider Event is Not Found", 400));
    }

    // Handle file upload if exists
    let sliderImageURL = existingGiftSliderEvent.sliderImage;
    if (req.files && req.files.length > 0) {
        sliderImageURL = req.files[0]?.key;
    }

    // Update Gift Slider Event Details
    if (name) existingGiftSliderEvent.name = name;
    if (sequence) existingGiftSliderEvent.sequence = sequence;
    if (eventId) existingGiftSliderEvent.eventId = eventId;
    if (active !== null && active !== undefined)
        existingGiftSliderEvent.active = active;
    if (sliderImageURL) existingGiftSliderEvent.sliderImage = sliderImageURL;
    if (content) existingGiftSliderEvent.content = JSON.parse(content);

    await existingGiftSliderEvent.save();

    res.status(200).json({
        success: true,
        message: "Gift Slider Event is Updated Successfully",
        giftSliderEvent: existingGiftSliderEvent,
    });
});

const getUserGiftSliderEvent = catchAsyncErrors(async (req, res, next) => {
    const slug = req.params.slug;

    const existingAnnuallyEvent = await AnnuallyEvent.findOne({slug: slug});
    console.log("The existingAnnually Event Value is:", existingAnnuallyEvent);

    if(!existingAnnuallyEvent){
        return next(new ErrorHandler("No Annually Event is Found with the Provided slug", 404));
    }

    const selectedLanguage = req.query.selectedLanguage || "en";

    const query = {
        eventId: existingAnnuallyEvent?._id,
        active: true,
    }

    const sliders = await giftSliderEventModel.find(query).lean();

    console.log("sliders are:", sliders);

    if (!sliders || sliders.length === 0) {
        return next(
            new ErrorHandler("No Gift Sliders Found or Fetched", 404)
        );
    }

    const formattedSlider = await Promise.all((sliders?.map(async (slider) => {
        console.log("The slider value is:", slider)
        const formattedData = {
            ...slider,
            sliderImage: slider?.sliderImage ? await getFullS3Url(slider?.sliderImage) : undefined,
            title: slider?.content?.title?.[selectedLanguage] || "",
            description: slider?.content?.description?.[selectedLanguage] || ""
        }
        return formattedData;
    })))

    res.status(200).json({
        success: true,
        message: "Gift Sliders fetched for User Successfully",
        giftSliders: formattedSlider
    })
});

module.exports = {
    createGiftSliderEvent,
    getGiftSliderEventList,
    getSingleGiftSliderEvent,
    updateGiftSliderEvent,
    getUserGiftSliderEvent
};