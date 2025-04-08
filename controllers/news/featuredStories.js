const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const FeaturedStoriesModel = require("../../models/news/featuredStories");
const { generateImageUrl } = require("../../utils/configUtils/generateFullURL");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");

const createFeaturedStoriesList = catchAsyncErrors(async (req, res, next) => {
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
        const { thumbnailImage } = req.files
        if (thumbnailImage) {
            thumbnailImgURL = thumbnailImage[0]?.key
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
        thumbnailImage: thumbnailImgURL,
    })

    res.status(200).json({
        success: true,
        message: "Featured Stories is Created Successfully",
        featuredStories: featuredStoriesData
    })
})

const getAllFeaturedStoriesList = catchAsyncErrors(async (req, res, next) => {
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
        if (featuredStories.thumbnailImage) {
            featuredStories.thumbnailImage = await getFullS3Url(featuredStories.thumbnailImage)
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

const getSingleFeaturedStories = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const storyId = req.params.storyId;

    const existingFeaturedStories = await FeaturedStoriesModel.findById(storyId).lean();

    if (!existingFeaturedStories) {
        return new ErrorHandler("News featured stories Doesn't Existing or Found", 404);
    }

    if (existingFeaturedStories) {
        existingFeaturedStories.thumbnailImage
            ? existingFeaturedStories.thumbnailImage = await getFullS3Url(existingFeaturedStories?.thumbnailImage)
            : existingFeaturedStories?.thumbnailImage;
    }

    res.status(200).json({
        success: true,
        message: "News featured stories is Fetched Successfully",
        featuredStoriesData: existingFeaturedStories,
    })

})

const updateFeaturedStoriesList = catchAsyncErrors(async (req, res, next) => {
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
        const { thumbnailImage } = req.files;
        if (thumbnailImage) {
            existingFeaturedStories.thumbnailImage = thumbnailImage[0]?.key;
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

const getAllFeaturedStoriesListForUser = catchAsyncErrors(async (req, res, next) => {
   
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;
    const type = req.query.type || "web";
    const selectedLanguage = req.query.selectedLanguage || "en";
    const skip = (page - 1) * limit;
    let query = { active: true, [`${type}.active`]: true };

    const featuredStoriesList = await FeaturedStoriesModel.find(query).limit(limit)
        .skip(skip).sort({ sequence: 1 });

    const totalCount = await FeaturedStoriesModel.countDocuments(query);
   

    // Format response data
    
    const formattedStoriesList = await Promise.all(featuredStoriesList.map(async (story) => {
      
        const formattedData = {
            thumbnailImage: story?.thumbnailImage ? await getFullS3Url(story.thumbnailImage) : '',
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
    }));


    const paginatedList = formattedStoriesList.slice(skip, skip + limit);

    res.status(200).json({
        success: true,
        message: "News Featured Stories data fetched successfully",
        featuredStoriesList: paginatedList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalFeaturedStories: totalCount,
        data: formattedStoriesList || [],
    });
});

const getSingleFeaturedStoriesForUserBasedOnSlug = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const StorySlug = req.params.storyId;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const type = req.query.type || "web";
    let formatedVJMLinks = []

    const existingFeaturedStories = await FeaturedStoriesModel.findOne({ slug: StorySlug });

    let formattedData = null;

    if (!existingFeaturedStories) {
        return next(new ErrorHandler("News featured stories Doesn't Existing or Found", 404));
    }

    if (type === "web") {
        formattedData = {
            thumbnailImage: existingFeaturedStories?.thumbnailImage ? await getFullS3Url(existingFeaturedStories?.thumbnailImage) : '',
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
            thumbnailImage: await getFullS3Url(existingFeaturedStories?.thumbnailImage),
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


   
    let latestVJMLinks = await FeaturedStoriesModel.find({ active: true, [`${type}.active`]: true }).sort({ createdAt: -1 }).limit(3);
   
    if (latestVJMLinks.length > 0) {
       
        formatedVJMLinks = await Promise.all(
            latestVJMLinks.map(async (latestLinks) => {
            let formattedVJMLinks = { ...latestLinks._doc };

            
            
            formattedVJMLinks.thumbnailImage = formattedVJMLinks.thumbnailImage
            ? await getFullS3Url(formattedVJMLinks.thumbnailImage)
            : null;
            

            if (type === "web") {
                delete formattedVJMLinks.app;
                
                formattedVJMLinks.title = formattedVJMLinks.web?.title?.[selectedLanguage] || "";
                
              }
    
              // Handle app-specific properties
              if (type === "app") {
                delete formattedArticle.web;
                
                formattedVJMLinks.title = formattedVJMLinks.title?.[selectedLanguage] || "";
              }


            return formattedVJMLinks;
            })
        )
    }

        

    res.status(200).json({
        success: true,
        message: "News featured stories is Fetched Successfully",
        featuredStoriesData: formattedData || {},
        vjmLinks: formatedVJMLinks || []
    })

})



module.exports = {
    createFeaturedStoriesList,
    getAllFeaturedStoriesList,
    getSingleFeaturedStories,
    updateFeaturedStoriesList,
    getAllFeaturedStoriesListForUser,
    getSingleFeaturedStoriesForUserBasedOnSlug,
}
