const { FAQModel } = require("../../../../models/events/annually/utils/faq");
const ErrorHandler = require("../../../../utils/errorHandler");
const { annuallyEvent } = require("../../../../models/events/annually/list");
const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");



// Controller to Create the FAQ
const createAnnuallyFAQ = catchAsyncErrors(async (req, res, next) => {
    let {
        name,
        sequence,
        content,
        eventId,
        active,
    } = req.body;

    const existingFAQ = await FAQModel.findOne({
        name: name,
    });
    if (existingFAQ) {
        return next(
            new ErrorHandler(
                "FAQ is Already Exists with Provided Name"
            )
        );
    }

    const faqAnnually = await FAQModel.create({
        name: name,
        sequence: sequence,
        content: content && JSON.parse(content),
        eventId: eventId,
        active: active,
    });

    res.status(200).json({
        success: true,
        faqAnnually,
        message: "FAQ is Created Successfully",
    });
});

// Controller To Get FAQ List
const getFAQAnnuallyList = catchAsyncErrors(async (req, res, next) => {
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

    let faqList;
    if (req.query.exportData === "true") {
        faqList = await FAQModel.find(query).sort({ createdAt: -1 });
    } else {
        faqList = await FAQModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }
    const totalCount = await FAQModel.find(query).countDocuments();

    if (!faqList) {
        return next(
            new ErrorHandler("No FAQ Entries are Found or Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All FAQ Entries are Fetched Successfully",
        faqList: faqList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalFAQs: totalCount,
    });
});

// Controller To Get Single FAQ Entry
const getSingleFAQAnnually = catchAsyncErrors(async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const faqId = req.params.faqId;

    let existingFAQ = await FAQModel.findById(faqId).lean();

    if (!existingFAQ) {
        return next(new ErrorHandler(
            "FAQ Entry Doesn't Exist or Found",
            404
        ));
    }

    res.status(200).json({
        success: true,
        message: "FAQ Entry is Fetched Successfully",
        faqAnauallyData:existingFAQ,
    });
});

// Controller To Update FAQ Entry
const updateFAQAnnually = catchAsyncErrors(async (req, res, next) => {
    const faqId = req.params.faqId;
    let {
        name,
        sequence,
        content,
        eventId,
        active,
    } = req.body;

    const existingFAQ = await FAQModel.findById(faqId);
    if (!existingFAQ) {
        return next(new ErrorHandler("Existing FAQ Entry is Not Found", 400));
    }

    if (name) existingFAQ.name = name;
    if (sequence) existingFAQ.sequence = sequence;
    if (active !== null && active !== undefined)
        existingFAQ.active = active;
    if (content) existingFAQ.content = JSON.parse(content);
    if (eventId) existingFAQ.eventId = eventId;

    await existingFAQ.save();

    res.status(200).json({
        success: true,
        message: "FAQ Entry is Updated Successfully",
        faqAnnually: existingFAQ,
    });
});

//Controller For User of FAQ Events
const getUserFAQAnnually = catchAsyncErrors(async (req, res, next) => {

    const slug = req.params.slug;

    const existingAnnuallyEvent = await annuallyEvent.findOne({slug: slug});
    console.log("The existingMonth Event Value is:", existingAnnuallyEvent);

    if(!existingAnnuallyEvent){
        return next(new ErrorHandler("No Monthly Event is Found with the Provided slug"), 404);
    }

    const selectedLanguage = req.query.selectedLanguage || "en";
    // const evendId = "67ecc794d5397fca82dad310"

    const query = {
        eventId: existingAnnuallyEvent?._id,
        active: true,
    }

    const faqs = await FAQModel.find(query).lean();


    if (!faqs) {
        return next(
            new ErrorHandler("NO Faqs Events is Found or Fetched", 404)
        );
    }

    const formattedFAQEvent = await Promise.all(faqs?.map(async (faq) => {
        console.log("The faq value is:", faq)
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
        FAQAnnuallyUserData: formattedFAQEvent
    })
});


module.exports = {
    createAnnuallyFAQ,
    getFAQAnnuallyList,
    getSingleFAQAnnually,
    updateFAQAnnually,
    getUserFAQAnnually
};