const YugrishiPoojaFAQ = require("../../models/yugrishi_pooja_center/faq");
const ErrorHandler = require("../../utils/errorHandler");
const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");

exports.createYugrishiPoojaFaq = catchAsyncErrors(async (req, res, next) => {

    console.log("yugrishi pooja faq", req.body)

    try {
        const createdYugrishiPoojaFaq = await YugrishiPoojaFAQ.create({
            name: req.body?.name,
            // type: req.body?.type,
            web: req.body.web ? JSON.parse(req.body.web) : undefined,
            app: req.body.app ? JSON.parse(req.body.app) : undefined,
            sequence: req.body.sequence,
            active: req.body.active
        })
        res.status(200).json({
            success: true,
            message: "FAQ List is Created Successfully",
            yugrishiPoojaFaq: createdYugrishiPoojaFaq,
        });
    } catch (error) {
        return next(new ErrorHandler(error.message, 500));
    }
});


// Controller To Get   yugrishi Pooja FAQ
exports.getAllYugrishiPoojaFaq = catchAsyncErrors(async (req, res, next) => {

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

    let YugrishiPoojaFaq;
    if (req.query.exportData === "true") {
        YugrishiPoojaFaq = await YugrishiPoojaFAQ.find(query);
    } else {
        YugrishiPoojaFaq = await YugrishiPoojaFAQ.find(query)
            .limit(limit)
            .skip(skip);
    }
    const totalCount = await YugrishiPoojaFAQ.find(query).countDocuments();

    if (!YugrishiPoojaFaq) {
        return next(
            new ErrorHandler("No yugrishi Pooja FAQ are Found to Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All  yugrishi Pooja FAQ is Fetched Successfully",
        YugrishiPoojaFaq,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalYugrishisFaq: totalCount,
    });
});

// Controller To Get the Single yugrishi Pooja FAQ
exports.getSingleYugrishiPoojaFaq = catchAsyncErrors(
    async (req, res, next) => {
        const YugrishiFaqId = req.params.id;
        const existingYugrishiPoojaFaq = await YugrishiPoojaFAQ.findById(YugrishiFaqId)

        if (!existingYugrishiPoojaFaq) {
            return new ErrorHandler("  Yugrishi FAQ Doesn't Existing or Found", 404);
        }

        res.status(200).json({
            success: true,
            message: "  YugrishiPooja is Fetched Successfully",
            YugrishiFaqData: existingYugrishiPoojaFaq,
        });
    }
);

//Controller To Update yugrishi Pooja FAQ
exports.updateYugrishiPoojaFaq = catchAsyncErrors(async (req, res, next) => {
    const YugrishiFaqId = req.params.id;
    let {
        name,
        sequence,
        // type,
        web,
        app,
        active  
    } = req.body;

    // Fetch the existing Category
    const existingYugrishiPoojaFaq = await YugrishiPoojaFAQ.findById(YugrishiFaqId);
    if (!existingYugrishiPoojaFaq) {
        return next(new ErrorHandler("  Yugrishi  Faq is Not Found", 400));
    }

    // Update Category details
    if (name) existingYugrishiPoojaFaq.name = name;
    // if (type) existingYugrishiPoojaFaq.type = type;
    if (active !== null && active !== undefined) existingYugrishiPoojaFaq.active = active
    if (sequence) existingYugrishiPoojaFaq.sequence = sequence;
    if (web) existingYugrishiPoojaFaq.web = JSON.parse(web);
    if (app) existingYugrishiPoojaFaq.app = JSON.parse(app);

    await existingYugrishiPoojaFaq.save();

    res.status(200).json({
        success: true,
        message: "  Faq is Updated Successfully",
        existingYugrishiPoojaFaq,
    });
});


// For User End
exports.getYugrishiPoojaFAQForUser = catchAsyncErrors(async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage || "en";
    const pageType = req.query.pageType || "spiritual";
    const type = req.query.type ?? "web";

    // let query = {

    // }


    // Fetch all active FAQs
    const yugrishiPoojaFaqs = await YugrishiPoojaFAQ.find({ active: true , type: pageType});

    if (!yugrishiPoojaFaqs.length) {
        return next(new ErrorHandler("No yugrishi Pooja FAQs found", 404));
    }

    // Format the data
    const formattedData = yugrishiPoojaFaqs.map((faq) => ({
        id: faq._id,
        name: faq.name,
        sequence: faq.sequence,
        // type: faq.type,
        web: faq.web.active
            ? {
                  question: faq.web.question?.[selectedLanguage] || faq.web.question?.en || "",
                  answer: faq.web.answer?.[selectedLanguage] || faq.web.answer?.en || "",
              }
            : null,
        app: faq.app.active
            ? {
                  question: faq.app.question?.[selectedLanguage] || faq.app.question?.en || "",
                  answer: faq.app.answer?.[selectedLanguage] || faq.app.answer?.en || "",
              }
            : null,
    }));

    res.status(200).json({
        success: true,
        message: "yugrishi Pooja FAQs fetched successfully",
        data: formattedData,
    });
});

