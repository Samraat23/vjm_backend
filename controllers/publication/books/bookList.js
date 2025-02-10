const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const BookList = require("../../../models/publication/books/bookList");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createBookList = catchAsyncErrors(async (req, res, next) => {
    let {
        title,
        shortDescription,
        slug,
        mrp,
        selling_price,
        edition,
        no_of_pages,
        rating,
        publish_date,
        tags,
        categories,
        isbn_code,
        authors,
        sku_code,
        publishers,
        language,
        book_type,
        metaTitle,
        metaDescription,
        metaKeywords,
        web,
        app,
        spiritual_book,
        sequence,
        active
    } = req.body;

    let deskImgURL;
    let mobImgURL;
    let featuredImgURL;
    let thumbnailImgURL;
    if (req.files) {
        const { desk_banner_image, mob_banner_image, featured_image, thumbnail_image, } = req.files;

        if (desk_banner_image) {
            deskImgURL = `/images/${desk_banner_image[0]?.filename}`;
        }
        if (mob_banner_image) {
            mobImgURL = `/images/${mob_banner_image[0]?.filename}`;
        }
        if (thumbnail_image) {
            thumbnailImgURL = `/images/${thumbnail_image[0]?.filename}`;
        }
        if (featured_image) {
            featuredImgURL = `/images/${featured_image[0]?.filename}`;
        }
    }

    const createdBookList = await BookList.create({
        title,
        shortDescription,
        slug,
        mrp,
        selling_price,
        sku_code,
        edition,
        no_of_pages,
        rating,
        publish_date,
        tags: tags ? tags.split(",").filter(Boolean) : [],
        categories: categories ? categories.split(",").filter(Boolean) : [],
        authors: authors ? authors.split(",").filter(Boolean) : [],
        publishers: publishers ? publishers.split(",").filter(Boolean) : [],
        language,
        book_type,
        isbn_code,
        metaTitle,
        metaDescription,
        metaKeywords,
        web: web ? JSON.parse(web) : undefined,
        app: app ? JSON.parse(app) : undefined,
        spiritual_book: spiritual_book ? JSON.parse(spiritual_book) : undefined,
        sequence,
        desk_banner_image: deskImgURL,
        mob_banner_image: mobImgURL,
        featured_image: featuredImgURL,
        thumbnail_image: thumbnailImgURL,
        active
    });

    res.status(200).json({
        success: true,
        message: "Book List is Created Successfully",
        bookList: createdBookList,
    });
});

// Controller To Get Wisdom Publication Book List
exports.getAllBookList = catchAsyncErrors(async (req, res, next) => {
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


    let publicationBookList;
    if (req.query.exportData === "true") {
        publicationBookList = await BookList.find(query);
    } else {
        publicationBookList = await BookList.find(query)
            .limit(limit)
            .skip(skip);
    }
    const totalCount = await BookList.find(query).countDocuments();

    if (!publicationBookList) {
        return next(
            new ErrorHandler("No Book List are Found to Fetched", 400)
        );
    }

    for (let publicationBook of publicationBookList) {
        if (publicationBook.desk_banner_image) {
            publicationBook.desk_banner_image = `${url}public${publicationBook.desk_banner_image}`;
        }
        if (publicationBook.mob_banner_image) {
            publicationBook.mob_banner_image = `${url}public${publicationBook.mob_banner_image}`;
        }
        if (publicationBook.thumbnail_image) {
            publicationBook.thumbnail_image = `${url}public${publicationBook.thumbnail_image}`;
        }
        if (publicationBook.featured_image) {
            publicationBook.featured_image = `${url}public${publicationBook.featured_image}`;
        }
    }

    res.status(200).json({
        success: true,
        message: "All Wisdom Book List is Fetched Successfully",
        publicationBookList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalWisdomPublicationBooks: totalCount,
    });
});

// Controller To Get the Single Book List
exports.getSingleBookList = catchAsyncErrors(
    async (req, res, next) => {
        const url = req.protocol + "://" + req.get("host");
        const bookId = req.params.bookId;

        const existingBookList = await BookList.findById(bookId
        ).populate({ path: "publishers" }).populate({ path: "authors" }).populate({
            path: "categories",
        }).populate({
            path: "tags",
        }).lean();

        if (!existingBookList) {
            return new ErrorHandler("Wisdom Publication Book Doesn't Existing or Found", 404);
        }

        if (existingBookList) {
            existingBookList.desk_banner_image
                ? (existingBookList.desk_banner_image = `${url}/public${existingBookList?.desk_banner_image}`)
                : existingBookList?.desk_banner_image;
            existingBookList.mob_banner_image
                ? (existingBookList.mob_banner_image = `${url}/public${existingBookList?.mob_banner_image}`)
                : existingBookList?.mob_banner_image;
            existingBookList.thumbnail_image
                ? (existingBookList.thumbnail_image = `${url}/public${existingBookList?.thumbnail_image}`)
                : existingBookList?.thumbnail_image;
            existingBookList.featured_image
                ? (existingBookList.featured_image = `${url}/public${existingBookList?.featured_image}`)
                : existingBookList?.featured_image;
        }

        res.status(200).json({
            success: true,
            message: "Wisdom Publication BookList is Fetched Successfully",
            wisdomBookData: existingBookList,
        });
    }
);

//Controller To Update Book List
exports.updateBookList = catchAsyncErrors(async (req, res, next) => {
    const bookId = req.params.bookId;
    let {
        title,
        shortDescription,
        slug,
        mrp,
        selling_price,
        edition,
        isbn_code,
        no_of_pages,
        sku_code,
        rating,
        publish_date,
        tags,
        categories,
        authors,
        publishers,
        language,
        book_type,
        metaTitle,
        metaDescription,
        metaKeywords,
        web,
        app,
        spiritual_book,
        sequence,
        active
    } = req.body;
    console.log("The active Value is:", active);

    // Fetch the existing Category
    const existingBookList = await BookList.findById(
        bookId
    );
    if (!existingBookList) {
        return next(new ErrorHandler("Wisdom Publication Book is Not Found", 400));
    }

    if (tags !== undefined) {
        if (tags) {
            tags = tags?.split(",").filter(Boolean);
        } else {
            tags = [];
        }
    }

    if (categories !== undefined) {
        if (categories) {
            categories = categories?.split(",").filter(Boolean);
        } else {
            categories = [];
        }
    }

    // Update Category details
    if (title) existingBookList.title = title;
    if (shortDescription)
        existingBookList.shortDescription = shortDescription;
    if (active !== null && active !== undefined)
        existingBookList.active = active;
    if (slug) existingBookList.slug = slug;
    if (mrp) existingBookList.mrp = mrp;
    if (sku_code) existingBookList.sku_code = sku_code;
    if (selling_price) existingBookList.selling_price = selling_price;
    if (edition) existingBookList.edition = edition;
    if (no_of_pages) existingBookList.no_of_pages = no_of_pages;
    if (rating) existingBookList.rating = rating;
    if (authors) existingBookList.authors = authors;
    if (isbn_code) existingBookList.isbn_code = isbn_code;
    if (publish_date) existingBookList.publish_date = publish_date;
    if (publishers) existingBookList.publishers = publishers;
    if (spiritual_book) existingBookList.spiritual_book = JSON.parse(spiritual_book);
    if (language) existingBookList.language = language;
    if (book_type) existingBookList.book_type = book_type;
    if (metaTitle) existingBookList.metaTitle = metaTitle;
    if (metaDescription)
        existingBookList.metaDescription = metaDescription;
    if (metaKeywords) existingBookList.metaKeywords = metaKeywords;
    if (tags) existingBookList.tags = tags;
    if (categories) existingBookList.categories = categories;
    if (sequence) existingBookList.sequence = sequence;
    if (web) existingBookList.web = JSON.parse(web);
    if (app) existingBookList.app = JSON.parse(app);
    // if (prefered_language) existingBookList.prefered_language = prefered_language;

    if (req.files) {
        const {
            thumbnail_image,
            desk_banner_image,
            mob_banner_image,
            trailer_thumbnail_image,
        } = req.files;
        if (thumbnail_image) {
            existingBookList.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
        }
        if (desk_banner_image) {
            existingBookList.desk_banner_image = `/images/${desk_banner_image[0]?.filename}`;
        }
        if (mob_banner_image) {
            existingBookList.mob_banner_image = `/images/${mob_banner_image[0]?.filename}`;
        }
        if (trailer_thumbnail_image) {
            existingBookList.trailer_thumbnail_image = `/images/${trailer_thumbnail_image[0]?.filename}`;
        }
    }

    await existingBookList.save();

    res.status(200).json({
        success: true,
        message: "Wisdom Publication Album is Updated Successfully",
        existingBookList,
    });
});

