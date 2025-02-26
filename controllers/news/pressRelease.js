const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const PressReleaseModel = require("../../models/news/pressRelease");
const { generateImageUrl } = require("../../utils/configUtils/generateFullURL");
const ErrorHandler = require("../../utils/errorHandler");

exports.createpressReleaseList = catchAsyncErrors(async (req, res, next) => {
    let {
        title,
        slug,
        sequence,
        metaTitle,
        metaDescription,
        readMore,
        metaKeyword,
        active,
        web,
        app,
    } = req.body

    let thumbnailImgURL;

    if (req.files) {
        const { thumbnail_image } = req.files
        if (thumbnail_image) {
            thumbnailImgURL = `/images/${thumbnail_image[0]?.filename}`
        }
    }

    const pressReleaseData = await PressReleaseModel.create({
        web: web ? JSON.parse(web) : undefined,
        app: app ? JSON.parse(app) : undefined,
        title,
        slug,
        sequence,
        metaTitle,
        metaDescription,
        readMore,
        metaKeyword,
        active,
        thumbnail_image: thumbnailImgURL,
    })

    res.status(200).json({
        success: true,
        message: "press Stories is Created Successfully",
        pressRelease: pressReleaseData
    })
})


exports.getAllPressReleaseList = catchAsyncErrors(async (req, res, next) => {

    console.log("reqest data come from deacther data", req.query)
    const url = process.env.SERVER_URL;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const skip = (page - 1) * limit;
    let query = {};
    console.log("startset 1 ")
    if (req.query.field && req.query.text) {
        console.log("startset 2 ")
        const field = req.query.field;
        query[field] = { $regex: req.query.text, $options: "i" };
        console.log("startset 3 ")
    }
    console.log("startset 4 ")
    if (req.query.active) {
        query.active = req.query.active === "true";
    }

    console.log("backend query data in featcher keyword", query)

    let pressReleaseList;
    if (req.query.exportData === "true") {
        pressReleaseList = await PressReleaseModel.find(query);
    } else {
        pressReleaseList = await PressReleaseModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }

    const totalCount = await PressReleaseModel.find(query).countDocuments();

    if (!pressReleaseList) {
        return next(new ErrorHandler("No Jeevan Sanchetna List Are Found To Fetched", 400));
    }

    for (let pressRelease of pressReleaseList) {
        if (pressRelease.thumbnail_image) {
            pressRelease.thumbnail_image = `${url}public${pressRelease.thumbnail_image}`
        }
    }

    res.status(200).json({
        success: true,
        message: "All press Stories List Fetched Successfully",
        pressReleaseList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalPressReleaseCount: totalCount,
    })
})

exports.getSinglePressRelease = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const storyId = req.params.storyId;

    const existingPressRelease = await PressReleaseModel.findById(storyId).lean();

    if (!existingPressRelease) {
        return new ErrorHandler("News press stories Doesn't Existing or Found", 404);
    }

    if (existingPressRelease) {
        existingPressRelease.thumbnail_image
            ? (existingPressRelease.thumbnail_image = `${url}public${existingPressRelease?.thumbnail_image}`)
            : existingPressRelease?.thumbnail_image;
    }

    res.status(200).json({
        success: true,
        message: "News press stories is Fetched Successfully",
        pressReleaseData: existingPressRelease,
    })

})

exports.updatePressReleaseList = catchAsyncErrors(async (req, res, next) => {
    const storyId = req.params.storyId;
    let { web, app, title,
        slug,
        sequence,
        metaTitle,
        metaDescription,
        readMore,
        metaKeyword,
        active, } = req.body;

    const existingPressRelease = await PressReleaseModel.findById(storyId);
    if (!existingPressRelease) {
        return next(new ErrorHandler("News press stories is Not Found", 400));
    }

    // if (active === "true") {
    //     // Deactivate all other records except the one being updated
    //     await PressReleaseModel.updateMany(
    //         { _id: { $ne: storyId } },
    //         { $set: { active: "false" } }
    //     );
    //     existingPressRelease.active = "true";
    // } else if (active === "false") {
    //     existingPressRelease.active = "false";
    // }

    // Update other fields only when active is false or normal updates
    if (title) existingPressRelease.title = title;
    if (slug) existingPressRelease.slug = slug;
    if (sequence) existingPressRelease.sequence = sequence;
    if (metaTitle) existingPressRelease.metaTitle = metaTitle;
    if (metaDescription) existingPressRelease.metaDescription = metaDescription;
    if (readMore) existingPressRelease.readMore = readMore;
    if (metaKeyword) existingPressRelease.metaKeyword = metaKeyword;
    if (active) existingPressRelease.active = active;
    if (web) existingPressRelease.web = JSON.parse(web);
    if (app) existingPressRelease.app = JSON.parse(app);

    if (req.files) {
        const { thumbnail_image } = req.files;
        if (thumbnail_image) {
            existingPressRelease.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
        }
    }

    // Save updated PressRelease
    await existingPressRelease.save();

    res.status(200).json({
        success: true,
        message: "News press stories is Updated Successfully",
        existingPressRelease,
    });
});

exports.getAllPressReleaseListForUser = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const type = req.query.type || "web";
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const selectedLanguage = req.query.selectedLanguage || "en";

    const generateImageUrl = (imgPath) => (imgPath ? `${url}public${imgPath}` : null);
    const skip = (page - 1) * limit;

    // Query to fetch active press stories based on type
    const query = { active: true };


    // console.log("khsbchbabac", query)
    // Fetch press Stories sorted by latest createdAt
    const pressReleaseList = await PressReleaseModel.find(query).sort({ sequence: 1 });

    const totalCount = await PressReleaseModel.countDocuments(query);

    // if (!pressReleaseList?.length) {
    //     return next(new ErrorHandler("No press Stories Found", 404));
    // }

    // Format response data
    const formattedStoriesList = pressReleaseList.map((story) => {
        const formattedData = {
            thumbnail_image: generateImageUrl(story?.thumbnail_image),
        };

        if (type === "web") {
            formattedData.title = story?.title;
            formattedData.slug = story?.slug;
            formattedData.metaTitle = story?.metaTitle;
            formattedData.metaDescription = story?.metaDescription;
            formattedData.metaKeyword = story?.metaKeyword;
            formattedData.readMore = story?.readMore;
            if (story?.web?.active) {
                formattedData.web = {
                    title: story.web.title?.[selectedLanguage] || "",
                    description: story.web.description?.[selectedLanguage] || "",
                    shortDescription: story.web.shortDescription?.[selectedLanguage] || "",
                };
            }
        } else if (type === "app") {
            formattedData.name = story?.name;
            formattedData.mrp = story?.mrp;
            formattedData.selling_price = story?.selling_price;
            if (story?.app?.active) {
                formattedData.app = {
                    title: story.app.title?.[selectedLanguage] || "",
                    description: story.app.description?.[selectedLanguage] || "",
                    shortDescription: story.app.shortDescription?.[selectedLanguage] || "",
                };
            }
        }

        return formattedData;
    });

    const paginatedList = formattedStoriesList.slice(skip, skip + limit);

    res.status(200).json({
        success: true,
        message: "News press Stories data fetched successfully",
        pressReleaseList: paginatedList || [],
        data: formattedStoriesList || [],
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalRelease: totalCount,
    });
});



exports.getSinglePressReleaseForUserBasedOnSlug = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const StorySlug = req.params.storyId;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const type = req.query.type || "web";


    const existingPressRelease = await PressReleaseModel.findOne({ slug: StorySlug });

    let formattedData = null;

    if(!existingPressRelease){
        return next(new ErrorHandler("News press Release Doesn't Existing or Found", 404));
    }

    if (type === "web") {
        formattedData = {
            thumbnail_image: generateImageUrl(existingPressRelease?.thumbnail_image),
            metaTitle: existingPressRelease?.metaTitle,
            metaDescription: existingPressRelease?.metaDescription,
            createdAt: existingPressRelease?.createdAt,
            metaKeyword: existingPressRelease?.metaKeyword,
            title: existingPressRelease?.web?.title?.[selectedLanguage] || "",
            shortDescription: existingPressRelease?.web?.shortDescription?.[selectedLanguage] || "",
            description: existingPressRelease?.web?.description?.[selectedLanguage] || "",
        };
    } else if (type === "app") {
        formattedData = {
            thumbnail_image: generateImageUrl(existingPressRelease?.thumbnail_image),
            name: existingPressRelease?.name,
            mrp: existingPressRelease?.mrp,
            selling_price: existingPressRelease?.selling_price,
            app: {
                title: existingPressRelease.app.title?.[selectedLanguage] || "",
                description: existingPressRelease.app.description?.[selectedLanguage] || "",
                shortDescription: existingPressRelease.app.shortDescription?.[selectedLanguage] || "",
            },
        };
    }


    console.log("formattedData", formattedData)

    res.status(200).json({
        success: true,
        message: "News press Release is Fetched Successfully",
        pressReleaseData: formattedData || {},
    })

})