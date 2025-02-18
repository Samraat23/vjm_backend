const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const EnewsList = require("../../../models/publication/enews/enewsList");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createEnewsList = catchAsyncErrors(async (req, res, next) => {
    let {
        web,
        app,
        name,
        sequence,
        active,
    } = req.body

    let thumbnailImgURL;
    let downloadFileURL;

    if ( req.files) {
        const {thumbnail_image, download_file } = req.files
        if (thumbnail_image) {
            thumbnailImgURL = `/images/${thumbnail_image[0]?.filename}`
        }
        if (download_file) {
            downloadFileURL = `/others/${download_file[0]?.filename}`
        }
    }

    const createEnewsList = await EnewsList.create({
        web: web ? JSON.parse(web) : undefined,
        app: app ? JSON.parse(app) : undefined,
        name,
        sequence,
        active,
        thumbnail_image: thumbnailImgURL,
        download_file: downloadFileURL,
    })

    res.status(200).json({
        success: true,
        message: "Enews List is Created Successfully",
        enewsList: createEnewsList
    })
})

exports.getAllEnewsList = catchAsyncErrors(async (req, res, next) => {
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

    let publicationEnewsList;
    if (req.query.exportData === "true") {
        publicationEnewsList = await EnewsList.find(query);
    } else {
        publicationEnewsList = await EnewsList.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1});
    }

    const totalCount = await EnewsList.find(query).countDocuments();

    if (!publicationEnewsList) {
        return next( new ErrorHandler("No News List Are Found To Fetched", 400));
    }

    for (let publicationEnews of publicationEnewsList) {
        if ( publicationEnews.thumbnail_image) {
            publicationEnews.thumbnail_image = `${url}public${publicationEnews.thumbnail_image}`
        }
        if ( publicationEnews.download_file) {
            publicationEnews.download_file = `${url}public${publicationEnews.download_file}`
        }
    }

    res.status(200).json({
        success: true,
        message: "All Wisdom Book List is Fetched Successfully",
        publicationEnewsList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalWisdomPublicationEnews: totalCount,
    })
})

exports.getSingleEnewsList = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const enewsId = req.params.enewsId;

    const existingEnewsList = await EnewsList.findById(enewsId).lean();

    if (!existingEnewsList) {
        return new ErrorHandler("Wisdom Publication Enews Doesn't Existing or Found", 404);
    }

    if (existingEnewsList) {
        existingEnewsList.thumbnail_image
            ? (existingEnewsList.thumbnail_image = `${url}public${existingEnewsList?.thumbnail_image}`)
            : existingEnewsList?.thumbnail_image;
        existingEnewsList.download_file
            ? (existingEnewsList.download_file = `${url}public${existingEnewsList?.download_file}`)
            : existingEnewsList?.download_file;
    }

    res.status(200).json({
        success: true,
        message: "Wisdom Publication EnewsList is Fetched Successfully",
        wisdomEnewsData: existingEnewsList,
    })

})

exports.updateEnewsList = catchAsyncErrors(async (req, res, next) => {
    const enewsId = req.params.enewsId;
    let {
        web,
        app,
        name,
        sequence,
        active,
    } = req.body;

    // Fetch the existing Category
    const existingEnewsList = await EnewsList.findById(enewsId);
    if (!existingEnewsList) {
        return next(new ErrorHandler("Wisdom Publication Enews is Not Found", 400));
    }


    // Update Category details
    if (name) existingEnewsList.name = name;
    if (sequence) existingEnewsList.sequence = sequence;
    if (web) existingEnewsList.web = JSON.parse(web);
    if (app) existingEnewsList.app = JSON.parse(app);
    if (active) existingEnewsList.active = active;

    if (req.files) {
        const {
            thumbnail_image,
            download_file
        } = req.files;

        if (thumbnail_image) {
            existingEnewsList.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
        }
        if (download_file) {
            existingEnewsList.download_file = `/others/${download_file[0]?.filename}`;
        }
    }

    await existingEnewsList.save();

    res.status(200).json({
        success: true,
        message: "Wisdom Publication Enews is Updated Successfully",
        existingEnewsList,
    });
});

// exports.getAllEnewsListForUser = catchAsyncErrors(async (req, res, next) => {
//     const url = process.env.SERVER_URL;
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 8;

//     const selectedLanguage = req.query.selectedLanguage || "en";
//     const type = req.query.type || "web";
//     const skip = (page - 1) * limit;

//     let query = {
//         active: 'true',
//         [`${type}.active`]: 'true'
//     }

//     let sortvalue = { sequence: 1 }

//     // Fetch paginated Enews data
//     let dataList = await EnewsList.find(query).skip(skip).limit(limit).sort(sortvalue).lean();

//     // Format the data list
//     const formattedDataList = dataList.map((data) => {
//         const thumbnailImg = data.thumbnail_image ? `${url}public${data.thumbnail_image}` : null;
//         const downloadImg = data.download_file ? `${url}public${data.download_file}` : null;

//         if (type === "web") {
//             return {
//                 name: data.name || '',
//                 thumbnail_image: thumbnailImg,
//                 download_file: downloadImg,
//                 title: data.web?.title?.[selectedLanguage] || '',
//                 description: data.web?.description?.[selectedLanguage] || '',
//             };
//         } else if (type === "app") {
//             return {
//                 name: data.name || '',
//                 sequence: data.sequence,
//                 thumbnailImg,
//                 title: data.app?.title?.[selectedLanguage] || '',
//                 description: data.app?.description?.[selectedLanguage] || '',
//             };
//         }
//     });

//     const paginatedList = formattedDataList.slice(skip, skip + limit)

//     // Response
//     res.status(200).json({
//         success: true,
//         message: "Wisdom Publication Enews data fetched successfully",
//         data: paginatedList, // Return empty array instead of an error
//         total: await EnewsList.countDocuments(), // Get total count for pagination

//     });
// });




exports.getAllEnewsListForUser = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const type = req.query.type ?? "web";

    const skip = (page - 1) * limit;

    let query = { active: true, [`${type}.active`]: true };

    let sortvalue = { sequence: 1 };
    if (req.query.sort === "newest") {
        sortvalue = { createdAt: -1 };
    } else if (req.query.sort === "oldest") {
        sortvalue = { createdAt: 1 };
    }


    console.log("requery data", query)

    // Fetch Enews List with pagination and sorting
    let enewsList = await EnewsList.find(query)
        .sort(sortvalue)
        .skip(skip)
        .limit(limit)
        .lean();

    const totalCount = await EnewsList.countDocuments(query);

    if (!enewsList.length) {
        return next(new ErrorHandler("No Enews List Found", 400));
    }

    // Format response data
    const formattedEnewsList = enewsList.map((news) => {
        const formattedData = { ...news };

        formattedData.thumbnail_image = news.thumbnail_image
            ? `${url}public${news.thumbnail_image}`
            : null;
        formattedData.download_file = news.download_file
            ? `${url}public${news.download_file}`
            : null;

        if (type === "web") {
            delete formattedData.app;
            if (news.web) {
                formattedData.web.title = news.web.title?.[selectedLanguage] || "";
                formattedData.web.description = news.web.description?.[selectedLanguage] || "";
            }
        }
        if (type === "app") {
            delete formattedData.web;
            if (news.app) {
                formattedData.app.title = news.app.title?.[selectedLanguage] || "";
                formattedData.app.description = news.app.description?.[selectedLanguage] || "";
            }
        }

        return formattedData;
    });

    // Pagination Response
    res.status(200).json({
        success: true,
        message: "Wisdom Publication Enews data fetched successfully",
        enewsList: formattedEnewsList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalEnews: totalCount,
    });
});
