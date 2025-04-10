
const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const { SpecialEvent } = require("../../../../models/events/special/list");
const { FAQSpecialEventModel } = require("../../../../models/events/special/utils/faqEvent");
const ErrorHandler = require("../../../../utils/errorHandler");



// Controller to Create the FAQ
const createFAQEvent = catchAsyncErrors(async (req, res, next) => {
    console.log("vikash", req.body)
    let {
        name,
        sequence,
        content,
        eventId,
        active,
    } = req.body;

    const existingFAQEvent = await FAQSpecialEventModel.findOne({
        name: name,
    });
    if (existingFAQEvent) {
        return next(
            new ErrorHandler(
                "FAQ is Already Exists with Provided Name"
            )
        );
    }

    const faqEvent = await FAQSpecialEventModel.create({
        name: name,
        sequence: sequence,
        content: content && JSON.parse(content),
        eventId: eventId,
        active: active,
    });

    res.status(200).json({
        success: true,
        faqEvent,
        message: "FAQ is Created Successfully",
    });
});

// Controller To Get FAQ List
const getFAQEventList = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const eventId = req.params.eventId;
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

    let faqEventList;
    if (req.query.exportData === "true") {
        faqEventList = await FAQSpecialEventModel.find(query).sort({ createdAt: -1 });
    } else {
        faqEventList = await FAQSpecialEventModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }
    const totalCount = await FAQSpecialEventModel.find(query).countDocuments();

    if (!faqEventList) {
        return next(
            new ErrorHandler("No FAQ Entries are Found or Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All FAQ Entries are Fetched Successfully",
        faqEventList: faqEventList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalFAQs: totalCount,
    });
});

// Controller To Get Single FAQ Entry
const getSingleFAQEvent = catchAsyncErrors(async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const faqId = req.params.faqId;

    let existingFAQEvent = await FAQSpecialEventModel.findById(faqId).lean();

    if (!existingFAQEvent) {
        return next(new ErrorHandler(
            "FAQ Entry Doesn't Exist or Found",
            404
        ));
    }

    res.status(200).json({
        success: true,
        message: "FAQ Entry is Fetched Successfully",
        faqEventData: existingFAQEvent,
    });
});

// Controller To Update FAQ Entry
const updateFAQEvent = catchAsyncErrors(async (req, res, next) => {
    const faqId = req.params.faqId;
    let {
        name,
        sequence,
        content,
        eventId,
        active,
    } = req.body;

    const existingFAQEvent = await FAQSpecialEventModel.findById(faqId);
    if (!existingFAQEvent) {
        return next(new ErrorHandler("Existing FAQ Entry is Not Found", 400));
    }

    if (name) existingFAQEvent.name = name;
    if (sequence) existingFAQEvent.sequence = sequence;
    if (active !== null && active !== undefined)
        existingFAQEvent.active = active;
    if (content) existingFAQEvent.content = JSON.parse(content);
    if (eventId) existingFAQEvent.eventId = eventId;

    await existingFAQEvent.save();

    res.status(200).json({
        success: true,
        message: "FAQ Entry is Updated Successfully",
        faqEvent: existingFAQEvent,
    });
});

//Controller For User of FAQ Events
const getUserFAQEvent = catchAsyncErrors(async (req, res, next) => {

    const slug = req.params.slug;

    const existingSpecialEvent = await SpecialEvent.findOne({slug: slug});

    if(!existingSpecialEvent){
        return next(new ErrorHandler("No Special Event is Found with the Provided slug"), 404);
    }

    const selectedLanguage = req.query.selectedLanguage || "en";
    // const evendId = "67ecc794d5397fca82dad310"

    const query = {
        eventId: existingSpecialEvent?._id,
        active: true,
    }

    const faqs = await FAQSpecialEventModel.find(query).lean();


    if (!faqs) {
        return next(
            new ErrorHandler("NO Faqs Events is Found or Fetched", 404)
        );
    }

    const formattedFAQEvent = await Promise.all(faqs?.map(async (faq) => {
        const formattedData = {
            ...faq,
            name: faq?.name,
            content: {
                question: faq?.content?.question[selectedLanguage] || "",
                answer: faq?.content?.answer[selectedLanguage] || ""
            }
        }
        
        return formattedData;
    }));

    res.status(200).json({
        success: true,
        message: "FAQ Events fetched for User Succesfully",
        data: formattedFAQEvent
    })
});


module.exports = {
    createFAQEvent,
    getFAQEventList,
    getSingleFAQEvent,
    updateFAQEvent,
    getUserFAQEvent
};