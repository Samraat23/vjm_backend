const { socialImpactModel } = require("../../../../models/events/monthly/utils/socialImpact");
const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");
const { MonthlyEvent } = require("../../../../models/events/monthly/list");



// Controller to Create the Social Impact 
const createSocialImpact = catchAsyncErrors(async (req, res, next) => {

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

    const existingSocialImpact = await socialImpactModel.findOne({
        name: name,
    });
    if (existingSocialImpact) {
        return next(
            new ErrorHandler(
                "Social Impact is Already Exists with Provided Name"
            )
        );
    }

    const socialImpact = await socialImpactModel.create({
        name: name,
        thumbnailImage: thumbnailImageURL,
        sequence: sequence,
        eventId: eventId,
        active: active,
        content: content && JSON.parse(content),
    });

    res.status(200).json({
        success: true,
        socialImpact,
        message: "Social Impact is Created Successfully",
    });
});


// Controller To Get Social Impact List
const getSocialImpactList = catchAsyncErrors(async (req, res, next) => {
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

    let socialImpactList;
    if (req.query.exportData === "true") {
        socialImpactList = await socialImpactModel.find(query).sort({ createdAt: -1 });
    } else {
        socialImpactList = await socialImpactModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }
    const totalCount = await socialImpactModel.find(query).countDocuments();

    if (!socialImpactList) {
        return next(
            new ErrorHandler("No Social Impact List are Found or Fetched", 400)
        );
    }

    for (let socialImpactData of socialImpactList) {
        if (socialImpactData?.thumbnailImage) {
            socialImpactData.thumbnailImage = await getFullS3Url(socialImpactData.thumbnailImage);
        }
    }

    res.status(200).json({
        success: true,
        message: "All Social Impact List is Fetched Successfully",
        socialImpactList: socialImpactList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalSocialImpacts: totalCount,
    });
});


// Controller To Get Single Social Impact
const getSingleSocialImpact = catchAsyncErrors(async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const impactId = req.params.impactId;

    let existingSocialImpact = await socialImpactModel.findById(impactId).lean();

    if (!existingSocialImpact) {
        return next(new ErrorHandler(
            "Social Impact Doesn't Exist or Found",
            404
        ));
    }


    if (existingSocialImpact?.thumbnailImage) {
        existingSocialImpact.thumbnailImage = await getFullS3Url(existingSocialImpact.thumbnailImage);
    }


    res.status(200).json({
        success: true,
        message: "Social Impact is Fetched Successfully",
        socialImpactData: existingSocialImpact,
    });
});


// Controller To Update Social Impact
const updateSocialImpact = catchAsyncErrors(async (req, res, next) => {
    const impactId = req.params.impactId;
    let {
        name,
        sequence,
        eventId,
        active,
        content
    } = req.body;

    const existingSocialImpact = await socialImpactModel.findById(impactId);
    if (!existingSocialImpact) {
        return next(new ErrorHandler("Existing Social Impact is Not Found", 400));
    }

    // Handle file upload if exists
    let thumbnailImageURL = existingSocialImpact.thumbnailImage;
    if (req.files) {
        const { thumbnailImage } = req.files;
        if (thumbnailImage) {
            thumbnailImageURL = thumbnailImage[0]?.key;
        }
    }

    // Update Social Impact Details
    if (name) existingSocialImpact.name = name;
    if (sequence) existingSocialImpact.sequence = sequence;
    if (eventId) existingSocialImpact.eventId = eventId;
    if (active !== null && active !== undefined)
        existingSocialImpact.active = active;
    if (thumbnailImageURL) existingSocialImpact.thumbnailImage = thumbnailImageURL;
    if (content) existingSocialImpact.content = JSON.parse(content);

    await existingSocialImpact.save();

    res.status(200).json({
        success: true,
        message: "Social Impact is Updated Successfully",
        socialImpact: existingSocialImpact,
    });
});

//Controller For User of Social Impact Events
const getUserSocialImpact = catchAsyncErrors(async (req, res, next) => {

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

    const impacts = await socialImpactModel.find(query).lean();


    if (!impacts) {
        return next(
            new ErrorHandler("NO Social Impact Events is Found or Fetched", 404)
        );
    }

    const formattedSocialImpactEvent = await Promise.all(impacts?.map(async (Impact) => {
      
        const formattedData = {
            ...Impact,
            name:Impact?.name,
            thumbnailImage: Impact?.thumbnailImage ? await getFullS3Url(Impact?.thumbnailImage) : undefined,
            content: {
                title: Impact?.content?.title[selectedLanguage] || "",
            }
        }
        return formattedData;
    }));

    res.status(200).json({
        success: true,
        message: "Social Impact Events fetched for User Succesfully",
        SocialImpactEventUserData: formattedSocialImpactEvent
    })
});


module.exports = {
    createSocialImpact,
    getSocialImpactList,
    getSingleSocialImpact,
    updateSocialImpact,
    getUserSocialImpact
};