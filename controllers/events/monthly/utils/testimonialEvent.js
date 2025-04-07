const { TestimonialEventModel } = require("../../../../models/events/monthly/utils/testimonialEvent");
const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");
const { MonthlyEvent } = require("../../../../models/events/monthly/list");

// Controller to Create the Testimonial Event
const createTestimonialEvent = catchAsyncErrors(async (req, res, next) => {
    let {
        name,
        link,
        sequence,
        content,
        eventId,
        active,
    } = req.body;

    const existingTestimonialEvent = await TestimonialEventModel.findOne({
        name: name,
    });
    if (existingTestimonialEvent) {
        return next(
            new ErrorHandler(
                "Testimonial Event is Already Exists with Provided Name"
            )
        );
    }

    const testimonialEvent = await TestimonialEventModel.create({
        name: name,
        link: link,
        sequence: sequence,
        eventId: eventId,
        active: active,
        content: content && JSON.parse(content)
    });

    res.status(200).json({
        success: true,
        testimonialEvent,
        message: "Testimonial Event is Created Successfully",
    });
});

// Controller To Get Testimonial Event List
const getTestimonialEventList = catchAsyncErrors(async (req, res, next) => {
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

    let testimonialEventList;
    if (req.query.exportData === "true") {
        testimonialEventList = await TestimonialEventModel.find(query).sort({ createdAt: -1 });
    } else {
        testimonialEventList = await TestimonialEventModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }
    const totalCount = await TestimonialEventModel.find(query).countDocuments();

    if (!testimonialEventList) {
        return next(
            new ErrorHandler("No Testimonial Events are Found or Fetched", 400)
        );
    }

    for (let testimonialData of testimonialEventList) {
        if (testimonialData?.testimonialImage) {
            testimonialData.testimonialImage = await getFullS3Url(testimonialData.testimonialImage);
        }
    }

    res.status(200).json({
        success: true,
        message: "All Testimonial Events are Fetched Successfully",
        testimonialEventList: testimonialEventList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalTestimonialEvents: totalCount,
    });
});

// Controller To Get Single Testimonial Event
const getSingleTestimonialEvent = catchAsyncErrors(async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const testimonialId = req.params.testimonialId;

    let existingTestimonialEvent = await TestimonialEventModel.findById(testimonialId).lean();

    if (!existingTestimonialEvent) {
        return next(new ErrorHandler(
            "Testimonial Event Doesn't Exist or Found",
            404
        ));
    }

    res.status(200).json({
        success: true,
        message: "Testimonial Event is Fetched Successfully",
        testimonialEventData: existingTestimonialEvent,
    });
});

// Controller To Update Testimonial Event
const updateTestimonialEvent = catchAsyncErrors(async (req, res, next) => {
    const testimonialId = req.params.testimonialId;
    let {
        name,
        link,
        sequence,
        content,
        eventId,
        active,
    } = req.body;

    const existingTestimonialEvent = await TestimonialEventModel.findById(testimonialId);
    if (!existingTestimonialEvent) {
        return next(new ErrorHandler("Existing Testimonial Event is Not Found", 400));
    }

    if (name) existingTestimonialEvent.name = name;
    if (link) existingTestimonialEvent.link = link;
    if (sequence) existingTestimonialEvent.sequence = sequence;
    if (eventId) existingTestimonialEvent.eventId = eventId;
    if (active !== null && active !== undefined)
        existingTestimonialEvent.active = active;
    if (content) existingTestimonialEvent.content = JSON.parse(content);

    await existingTestimonialEvent.save();

    res.status(200).json({
        success: true,
        message: "Testimonial Event is Updated Successfully",
        testimonialEvent: existingTestimonialEvent,
    });
});

//Controller For User of Testimonial Events
const getUserTestimonialEvent = catchAsyncErrors(async (req, res, next) => {

    const slug = req.params.slug;

    const existingMonthlyEvent = await MonthlyEvent.findOne({slug: slug});
    console.log("The existingMonth Event Value is:", existingMonthlyEvent);

    if(!existingMonthlyEvent){
        return next(new ErrorHandler("No Monthly Event is Found with the Provided slug"), 404);
    }

    const selectedLanguage = req.query.selectedLanguage || "en";
    // const evendId = "67ecc794d5397fca82dad310"

    const query = {
        eventId: existingMonthlyEvent?._id,
        active: true,
    }

    const Testimonials = await TestimonialEventModel.find(query).lean();


    if (!Testimonials) {
        return next(
            new ErrorHandler("NO Testimonials Events is Found or Fetched", 404)
        );
    }

    const formattedTestimonialEvent = await Promise.all(Testimonials?.map(async (Testimonial) => {
        console.log("The Testimonial value is:", Testimonial)
        const formattedData = {
            ...Testimonial,
            thumbnailImage: Testimonial?.thumbnailImage ? await getFullS3Url(Testimonial?.thumbnailImage) : undefined,
            link:Testimonial?.link,
            content: {
                testifier: Testimonial?.content?.testifier[selectedLanguage] || "",
            }
        }
        return formattedData;
    }));

    res.status(200).json({
        success: true,
        message: "Testimonial Events fetched for User Succesfully",
        TestimonialEventUserData: formattedTestimonialEvent
    })
});

module.exports = {
    createTestimonialEvent,
    getTestimonialEventList,
    getSingleTestimonialEvent,
    updateTestimonialEvent,
    getUserTestimonialEvent
};