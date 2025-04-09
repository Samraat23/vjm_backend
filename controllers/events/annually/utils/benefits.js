const { AnnuallyEvent } = require("../../../../models/events/annually/list");
const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");
const { BenefitsSliderEventModel } = require("../../../../models/events/annually/utils/benefits");

// Controller to Create the Benefits Slider Event List
const createBenefitsSliderEvent = catchAsyncErrors(async (req, res, next) => {
    let {
        name,
        sequence,
        eventId,
        active,
        content
    } = req.body;

    let logoImageURL;

    if (req.files) {
        const { logoImage } = req.files;

        if (logoImage) {
            logoImageURL = logoImage[0]?.key;
        }
    }

    const existingBenefitsSliderEvent = await BenefitsSliderEventModel.findOne({
        name: name,
    });
    
    if (existingBenefitsSliderEvent) {
        return next(
            new ErrorHandler(
                "Benefits Slider Event Already Exists with Provided Name"
            )
        );
    }

    const benefitsSliderEvent = await BenefitsSliderEventModel.create({
        name: name,
        logoImage: logoImageURL,
        sequence: sequence,
        eventId: eventId,
        active: active,
        content: content && JSON.parse(content)
    });

    res.status(200).json({
        success: true,
        benefitsSliderEvent,
        message: "Benefits Slider Event List is Created Successfully",
    });
});

// Controller To Get Benefits Slider Event List
const getBenefitsSliderEventList = catchAsyncErrors(async (req, res, next) => {
    console.log("start")
    const eventId = req.params.eventId
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const skip = (page - 1) * limit;

    let query = {
        eventId: eventId
    };
    if (req.query.field && req.query.text) {
        const field = req.query.field;
        query[field] = { $regex: req.query.text, $options: "i" };
    }

    if (req.query.active) {
        query.active = req.query.active === "true";
    }

    let benefitsSliderEventList;
    if (req.query.exportData === "true") {
        benefitsSliderEventList = await BenefitsSliderEventModel.find(query).sort({ createdAt: -1 });
    } else {
        benefitsSliderEventList = await BenefitsSliderEventModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }
    const totalCount = await BenefitsSliderEventModel.find(query).countDocuments();

    if (!benefitsSliderEventList) {
        return next(
            new ErrorHandler("No Benefits Slider Event List are Found or Fetched", 400)
        );
    }

    for (let sliderData of benefitsSliderEventList) {
        if (sliderData?.logoImage) {
            sliderData.logoImage = await getFullS3Url(sliderData.logoImage);
        }
    }

    res.status(200).json({
        success: true,
        message: "All Benefits Slider Event List is Fetched Successfully",
        benefitsSliderEventList: benefitsSliderEventList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalBenefitsSliderEvents: totalCount,
    });
});

// Controller To Get Single Benefits Slider Event
const getSingleBenefitsSliderEvent = catchAsyncErrors(async (req, res, next) => {
    const sliderId = req.params.sliderId;

    let existingBenefitsSliderEvent = await BenefitsSliderEventModel.findById(sliderId).lean();

    if (!existingBenefitsSliderEvent) {
        return next(new ErrorHandler(
            "Benefits Slider Event Doesn't Exist or Found",
            404
        ));
    }

    if (existingBenefitsSliderEvent?.logoImage) {
        existingBenefitsSliderEvent.logoImage = await getFullS3Url(existingBenefitsSliderEvent.logoImage);
    }

    res.status(200).json({
        success: true,
        message: "Benefits Slider Event is Fetched Successfully",
        benefitsSliderEventData: existingBenefitsSliderEvent,
    });
});

// Controller To Update Benefits Slider Event
const updateBenefitsSliderEvent = catchAsyncErrors(async (req, res, next) => {
    const sliderId = req.params.sliderId;
    let {
        name,
        sequence,
        eventId,
        active,
        content
    } = req.body;

    const existingBenefitsSliderEvent = await BenefitsSliderEventModel.findById(sliderId);
    if (!existingBenefitsSliderEvent) {
        return next(new ErrorHandler("Existing Benefits Slider Event is Not Found", 400));
    }

    // Handle file upload if exists
    let logoImageURL = existingBenefitsSliderEvent.logoImage;
    if (req.files && req.files.length > 0) {
        logoImageURL = req.files[0]?.key;
    }

    // Update Benefits Slider Event Details
    if (name) existingBenefitsSliderEvent.name = name;
    if (sequence) existingBenefitsSliderEvent.sequence = sequence;
    if (eventId) existingBenefitsSliderEvent.eventId = eventId;
    if (active !== null && active !== undefined)
        existingBenefitsSliderEvent.active = active;
    if (logoImageURL) existingBenefitsSliderEvent.logoImage = logoImageURL;
    if (content) existingBenefitsSliderEvent.content = JSON.parse(content);

    await existingBenefitsSliderEvent.save();

    res.status(200).json({
        success: true,
        message: "Benefits Slider Event is Updated Successfully",
        benefitsSliderEvent: existingBenefitsSliderEvent,
    });
});

const getUserBenefitsSliderEvent = catchAsyncErrors(async (req, res, next) => {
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

    const sliders = await BenefitsSliderEventModel.find(query).lean();

    console.log("sliders are:", sliders);

    if (!sliders || sliders.length === 0) {
        return next(
            new ErrorHandler("No Benefits Sliders Found or Fetched", 404)
        );
    }

    const formattedSlider = await Promise.all((sliders?.map(async (slider) => {
        console.log("The slider value is:", slider)
        const formattedData = {
            ...slider,
            logoImage: slider?.logoImage ? await getFullS3Url(slider?.logoImage) : undefined,
            title: slider?.content?.title?.[selectedLanguage] || "",
            description: slider?.content?.description?.[selectedLanguage] || ""
        }
        return formattedData;
    })))

    res.status(200).json({
        success: true,
        message: "Benefits Sliders fetched for User Successfully",
        benefitsSliders: formattedSlider
    })
});

module.exports = {
    createBenefitsSliderEvent,
    getBenefitsSliderEventList,
    getSingleBenefitsSliderEvent,
    updateBenefitsSliderEvent,
    getUserBenefitsSliderEvent
};