const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const Author = require("../../../models/publication/books/author");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createAuthorList = catchAsyncErrors(async (req, res, next) => {
    let {
        name,
        slug,
        title,
    } = req.body;
    // Validate required fields
    if (!name || !slug) {
        return next(new ErrorHandler("Name and Slug are required.", 400));
    }

    let bannerImgURL, mobBannerImgURL, thumbnailImgURL, authorImgURL;

    // Handle file uploads if req.files exist
    if (req.files) {
        const { banner_image, mob_banner_image, thumbnail_image, author_image } = req.files;

        if (banner_image) {
            bannerImgURL = banner_image[0]?.key;
        }
        if (mob_banner_image) {
            mobBannerImgURL = mob_banner_image[0]?.key;
        }
        if (thumbnail_image) {
            thumbnailImgURL = thumbnail_image[0]?.key;
        }
        if (author_image) {
            authorImgURL = author_image[0]?.key;
        }
    }

    // Create new Author
    const author = await Author.create({
        name,
        slug,
        title: title && JSON.parse(title),
        banner_image: bannerImgURL,
        mob_banner_image: mobBannerImgURL,
        thumbnail_image: thumbnailImgURL,
        author_image: authorImgURL,
    });

    res.status(201).json({
        success: true,
        message: "Author created successfully",
        data: author,
    });
});


const getAuthor = catchAsyncErrors(async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let query = {};
    if (req.params.slug) {
        query.slug = req.params.slug;
    }

    if (req.query.field && req.query.text) {
        const field = req.query.field;
        query[field] = { $regex: req.query.text, $options: "i" };
    }

    if (req.query.active) {
        query.active = req.query.active === "true";
    }

    let authorList;
    if (req.query.exportData === "true") {
        authorList = await Author.find(query);
    } else {
        authorList = await Author.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }

    const totalCount = await Author.countDocuments(query);

    if (!authorList || authorList.length === 0) {
        return next(new ErrorHandler("No authors found.", 404));
    }

    for (let author of authorList) {
        if (author.banner_image) {
            author.banner_image = await getFullS3Url(author.banner_image);
        }
        if (author.mob_banner_image) {
            author.mob_banner_image = await getFullS3Url(author.mob_banner_image);
        }
        if (author.thumbnail_image) {
            author.thumbnail_image = await getFullS3Url(author.thumbnail_image);
        }
        if (author.author_image) {
            author.author_image = await getFullS3Url(author.author_image);
        }
    }

    res.status(200).json({
        success: true,
        message: "Author data fetched successfully.",
        authorList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalAuthor: totalCount,
    });
});


const getSingleAuthor = catchAsyncErrors(async (req, res, next) => {
    const authorId = req.params.authorId;

    const existingAuthor = await Author.findById(authorId).lean();

    if (!existingAuthor) {
        return next(new ErrorHandler("Author Doesn't Exist or Not Found", 404));
    }
    // Construct full image URLs
    if (existingAuthor.banner_image) {
        existingAuthor.banner_image = await getFullS3Url(existingAuthor.banner_image);
    }
    if (existingAuthor.mob_banner_image) {
        existingAuthor.mob_banner_image = await getFullS3Url(existingAuthor.mob_banner_image);
    }
    if (existingAuthor.thumbnail_image) {
        existingAuthor.thumbnail_image = await getFullS3Url(existingAuthor.thumbnail_image);
    }
    if (existingAuthor.author_image) {
        existingAuthor.author_image = await getFullS3Url(existingAuthor.author_image);
    }

    res.status(200).json({
        success: true,
        message: "Author Data Fetched Successfully",
        authorData: existingAuthor,
    });
});


const updateAuthor = catchAsyncErrors(async (req, res, next) => {
    const authorId = req.params.authorId;
    let {
        name,
        title,
        slug,
    } = req.body;

    const existingAuthor = await Author.findById(authorId);
    if (!existingAuthor) {
        return next(new ErrorHandler("Author Not Found", 400));
    }

    // Update Author details
    if (name) existingAuthor.name = name;
    if (slug) existingAuthor.slug = slug;
    if (title) existingAuthor.title = JSON.parse(title);

    if (req.files) {
        const { thumbnail_image, banner_image, mob_banner_image, author_image } = req.files;
        if (thumbnail_image) {
            existingAuthor.thumbnail_image = thumbnail_image[0]?.key;
        }
        if (banner_image) {
            existingAuthor.banner_image = banner_image[0]?.key;
        }
        if (mob_banner_image) {
            existingAuthor.mob_banner_image = mob_banner_image[0]?.key;
        }
        if (author_image) {
            existingAuthor.author_image = author_image[0]?.key;
        }
    }

    await existingAuthor.save();

    res.status(200).json({
        success: true,
        message: "Author is Updated Successfully",
        existingAuthor,
    });
});


module.exports = {
    createAuthorList,
    getAuthor,
    getSingleAuthor,
    updateAuthor,
}