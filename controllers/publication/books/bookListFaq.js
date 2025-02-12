const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const BookListFAQ = require("../../../models/publication/books/bookListFaq");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createBookListFaq = catchAsyncErrors(async (req, res, next) => {

    try {
        const createdBookListFaq = await BookListFAQ.create({
            name: req.body?.name,
            type: req.body?.type,
            web: req.body.web ? JSON.parse(req.body.web) : undefined,
            app: req.body.app ? JSON.parse(req.body.app) : undefined,
            sequence: req.body.sequence,
            active: req.body.active
        })
        res.status(200).json({
            success: true,
            message: "FAQ List is Created Successfully",
            bookListFaq: createdBookListFaq,
        });
    } catch (error) {
        return next(new ErrorHandler(error.message, 500));
    }
});


// Controller To Get Wisdom Publication Book List FAQ
exports.getAllBookListFaq = catchAsyncErrors(async (req, res, next) => {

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

    let publicationBookListFaq;
    if (req.query.exportData === "true") {
        publicationBookListFaq = await BookListFAQ.find(query);
    } else {
        publicationBookListFaq = await BookListFAQ.find(query)
            .limit(limit)
            .skip(skip);
    }
    const totalCount = await BookListFAQ.find(query).countDocuments();

    if (!publicationBookListFaq) {
        return next(
            new ErrorHandler("No Book List FAQ are Found to Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All Wisdom Book List FAQ is Fetched Successfully",
        publicationBookListFaq,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalWisdomPublicationBooksFaq: totalCount,
    });
});

// Controller To Get the Single Book List FAQ
exports.getSingleBookListFaq = catchAsyncErrors(
    async (req, res, next) => {
        const bookFaqId = req.params.id;
        const existingBookListFaq = await BookListFAQ.findById(bookFaqId)

        if (!existingBookListFaq) {
            return new ErrorHandler("Wisdom Publication Book FAQ Doesn't Existing or Found", 404);
        }

        res.status(200).json({
            success: true,
            message: "Wisdom Publication BookList is Fetched Successfully",
            wisdomBookFaqData: existingBookListFaq,
        });
    }
);

//Controller To Update Book List FAQ
exports.updateBookListFaq = catchAsyncErrors(async (req, res, next) => {
    const bookFaqId = req.params.id;
    let {
        name,
        sequence,
        type,
        web,
        app,
        active  
    } = req.body;

    // Fetch the existing Category
    const existingBookListFaq = await BookListFAQ.findById(bookFaqId);
    if (!existingBookListFaq) {
        return next(new ErrorHandler("Wisdom Publication Book  Faq is Not Found", 400));
    }

    // Update Category details
    if (name) existingBookListFaq.name = name;
    if (type) existingBookListFaq.type = type;
    if (active !== null && active !== undefined) existingBookListFaq.active = active
    if (sequence) existingBookListFaq.sequence = sequence;
    if (web) existingBookListFaq.web = JSON.parse(web);
    if (app) existingBookListFaq.app = JSON.parse(app);

    await existingBookListFaq.save();

    res.status(200).json({
        success: true,
        message: "Wisdom Publication Faq is Updated Successfully",
        existingBookListFaq,
    });
});


// For User End
exports.getBookListFAQForUser = catchAsyncErrors(async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage || "en";
    const pageType = req.query.pageType || "spiritual";
    const type = req.query.type ?? "web";

    // let query = {

    // }


    // Fetch all active FAQs
    const bookListFaqs = await BookListFAQ.find({ active: true , type: pageType});

    if (!bookListFaqs.length) {
        return next(new ErrorHandler("No Book List FAQs found", 404));
    }

    // Format the data
    const formattedData = bookListFaqs.map((faq) => ({
        id: faq._id,
        name: faq.name,
        sequence: faq.sequence,
        type: faq.type,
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
        message: "Book List FAQs fetched successfully",
        data: formattedData,
    });
});

