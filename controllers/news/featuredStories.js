const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const FeaturedStoriesModel = require("../../models/news/featuredStories");
const { generateImageUrl } = require("../../utils/configUtils/generateFullURL");
const ErrorHandler = require("../../utils/errorHandler");

exports.createfeaturedStoriesList = catchAsyncErrors(async (req, res, next) => {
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

    const featuredStoriesData = await FeaturedStoriesModel.create({
        web: web ? JSON.parse(web) : undefined,
        app: app ? JSON.parse(app) : undefined,
        title,
        sequence,
        metaTitle,
        slug,
        metaDescription,
        readMore,
        metaKeyword,
        active,
        thumbnail_image: thumbnailImgURL,
    })

    res.status(200).json({
        success: true,
        message: "Featured Stories is Created Successfully",
        featuredStories: featuredStoriesData
    })
})


exports.getAllFeaturedStoriesList = catchAsyncErrors(async (req, res, next) => {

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

    let featuredStoriesList;
    if (req.query.exportData === "true") {
        featuredStoriesList = await FeaturedStoriesModel.find(query);
    } else {
        featuredStoriesList = await FeaturedStoriesModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }

    const totalCount = await FeaturedStoriesModel.find(query).countDocuments();

    if (!featuredStoriesList) {
        return next(new ErrorHandler("No Jeevan Sanchetna List Are Found To Fetched", 400));
    }

    for (let featuredStories of featuredStoriesList) {
        if (featuredStories.thumbnail_image) {
            featuredStories.thumbnail_image = `${url}public${featuredStories.thumbnail_image}`
        }
    }

    res.status(200).json({
        success: true,
        message: "All Featured Stories List Fetched Successfully",
        featuredStoriesList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalFeaturedStoriesCount: totalCount,
    })
})

exports.getSingleFeaturedStories = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const storyId = req.params.storyId;

    const existingFeaturedStories = await FeaturedStoriesModel.findById(storyId).lean();

    if (!existingFeaturedStories) {
        return new ErrorHandler("News featured stories Doesn't Existing or Found", 404);
    }

    if (existingFeaturedStories) {
        existingFeaturedStories.thumbnail_image
            ? (existingFeaturedStories.thumbnail_image = `${url}public${existingFeaturedStories?.thumbnail_image}`)
            : existingFeaturedStories?.thumbnail_image;
    }

    res.status(200).json({
        success: true,
        message: "News featured stories is Fetched Successfully",
        featuredStoriesData: existingFeaturedStories,
    })

})

exports.updateFeaturedStoriesList = catchAsyncErrors(async (req, res, next) => {
    const storyId = req.params.storyId;
    let { web, app, title,
        slug,
        sequence,
        metaTitle,
        metaDescription,
        readMore,
        metaKeyword,
        active, } = req.body;

    const existingFeaturedStories = await FeaturedStoriesModel.findById(storyId);
    if (!existingFeaturedStories) {
        return next(new ErrorHandler("News featured stories is Not Found", 400));
    }

    // if (active === "true") {
    //     // Deactivate all other records except the one being updated
    //     await FeaturedStoriesModel.updateMany(
    //         { _id: { $ne: storyId } },
    //         { $set: { active: "false" } }
    //     );
    //     existingFeaturedStories.active = "true";
    // } else if (active === "false") {
    //     existingFeaturedStories.active = "false";
    // }

    // Update other fields only when active is false or normal updates
    if (title) existingFeaturedStories.title = title;
    if (slug) existingFeaturedStories.slug = slug;
    if (sequence) existingFeaturedStories.sequence = sequence;
    if (metaTitle) existingFeaturedStories.metaTitle = metaTitle;
    if (metaDescription) existingFeaturedStories.metaDescription = metaDescription;
    if (readMore) existingFeaturedStories.readMore = readMore;
    if (metaKeyword) existingFeaturedStories.metaKeyword = metaKeyword;
    if (active) existingFeaturedStories.active = active;
    if (web) existingFeaturedStories.web = JSON.parse(web);
    if (app) existingFeaturedStories.app = JSON.parse(app);

    if (req.files) {
        const { thumbnail_image } = req.files;
        if (thumbnail_image) {
            existingFeaturedStories.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
        }
    }

    // Save updated FeaturedStories
    await existingFeaturedStories.save();

    res.status(200).json({
        success: true,
        message: "News featured stories is Updated Successfully",
        existingFeaturedStories,
    });
});

exports.getAllFeaturedStoriesListForUser = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const type = req.query.type || "web";
    const selectedLanguage = req.query.selectedLanguage || "en";

    const generateImageUrl = (imgPath) => (imgPath ? `${url}public${imgPath}` : null);

    // Query to fetch active featured stories based on type
    const query = { active: true };


    // console.log("khsbchbabac", query)
    // Fetch Featured Stories sorted by latest createdAt
    const featuredStoriesList = await FeaturedStoriesModel.find(query).sort({ sequence: 1 });

    // if (!featuredStoriesList.length) {
    //     return next(new ErrorHandler("No Featured Stories Found", 404));
    // }

    // Format response data
    const formattedStoriesList = featuredStoriesList.map((story) => {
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

    res.status(200).json({
        success: true,
        message: "News Featured Stories data fetched successfully",
        data: formattedStoriesList || [],
    });
});



exports.getSingleFeaturedStoriesForUserBasedOnSlug = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const StorySlug = req.params.storyId;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const type = req.query.type || "web";


    const existingFeaturedStories = await FeaturedStoriesModel.findOne({ slug: StorySlug });

    let formattedData = null;

    if(!existingFeaturedStories){
        return next(new ErrorHandler("News featured stories Doesn't Existing or Found", 404));
    }

    if (type === "web") {
        formattedData = {
            thumbnail_image: generateImageUrl(existingFeaturedStories?.thumbnail_image),
            metaTitle: existingFeaturedStories?.metaTitle,
            metaDescription: existingFeaturedStories?.metaDescription,
            createdAt: existingFeaturedStories?.createdAt,
            metaKeyword: existingFeaturedStories?.metaKeyword,
            title: existingFeaturedStories?.web?.title?.[selectedLanguage] || "",
            shortDescription: existingFeaturedStories?.web?.shortDescription?.[selectedLanguage] || "",
            description: existingFeaturedStories?.web?.description?.[selectedLanguage] || "",
        };
    } else if (type === "app") {
        formattedData = {
            thumbnail_image: generateImageUrl(existingFeaturedStories?.thumbnail_image),
            name: existingFeaturedStories?.name,
            mrp: existingFeaturedStories?.mrp,
            selling_price: existingFeaturedStories?.selling_price,
            app: {
                title: existingFeaturedStories.app.title?.[selectedLanguage] || "",
                description: existingFeaturedStories.app.description?.[selectedLanguage] || "",
                shortDescription: existingFeaturedStories.app.shortDescription?.[selectedLanguage] || "",
            },
        };
    }


    console.log("formattedData", formattedData)

    res.status(200).json({
        success: true,
        message: "News featured stories is Fetched Successfully",
        featuredStoriesData: formattedData || {},
    })

})
