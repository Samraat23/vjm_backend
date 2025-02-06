const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const Author = require("../../../models/publication/books/author");
const { cleanPathURL } = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createAuthorList = catchAsyncErrors(async (req, res, next) => {
    let { 
        name, 
        slug, 
        title, 
        banner_image, 
        thumbnail_image, 
        author_image 
    } = req.body;

    console.log("This is a Rest data", req.body);
    // Validate required fields
    if (!name || !slug) {
        return next(new ErrorHandler("Name and Slug are required.", 400));
    }

    // Check if the slug is a reserved keyword
    // if (wisdomReserveKeywords.includes(slug.toLowerCase())) {
    //     return next(new ErrorHandler("This slug is reserved and cannot be used.", 400));
    // }

    let bannerImgURL, thumbnailImgURL, authorImgURL;

    // Handle file uploads if req.files exist
    if (req.files) {
        const { banner_image, thumbnail_image, author_image } = req.files;

        if (banner_image) {
            bannerImgURL = `/images/${banner_image[0]?.filename}`;
        }
        if (thumbnail_image) {
            thumbnailImgURL = `/images/${thumbnail_image[0]?.filename}`;
        }
        if (author_image) {
            authorImgURL = `/images/${author_image[0]?.filename}`;
        }
    }

    // Create new Author
    const author = await Author.create({
        name,
        slug,
        title: title && JSON.parse(title),
        banner_image: bannerImgURL,
        thumbnail_image: thumbnailImgURL,
        author_image: authorImgURL,
    });

    res.status(201).json({
        success: true,
        message: "Author created successfully",
        data: author,
    });

});


exports.getAuthor = catchAsyncErrors(async (req, res, next) => {
    console.log("get Author Data")
    const url = process.env.SERVER_URL;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    console.log("The req.query value is:", req.query);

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

    console.log("The Query value is:", query);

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
            author.banner_image = `${url}public${author.banner_image}`;
        }
        if (author.thumbnail_image) {
            author.thumbnail_image = `${url}public${author.thumbnail_image}`;
        }
        if (author.author_image) {
            author.author_image = `${url}public${author.author_image}`;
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


exports.getSingleAuthor = catchAsyncErrors(async (req, res, next) => {

    const url = process.env.SERVER_URL;
    const authorId = req.params.authorId;

    console.log("authorId req body", authorId)

    const existingAuthor = await Author.findById(authorId).lean() 

    console.log("Testign", existingAuthor)

    if (!existingAuthor) {
        console.log("testing 3")
        return next(new ErrorHandler("Author Doesn't Exist or Not Found", 404));
    }
    console.log("Testing 2")
    // Construct full image URLs
    if (existingAuthor.banner_image) {
        existingAuthor.banner_image = `${url}public${existingAuthor.banner_image}`;
    }
    if (existingAuthor.thumbnail_image) {
        existingAuthor.thumbnail_image = `${url}public${existingAuthor.thumbnail_image}`;
    }
    if (existingAuthor.author_image) {
        existingAuthor.author_image = `${url}public${existingAuthor.author_image}`;
    }

    res.status(200).json({
        success: true,
        message: "Author Data Fetched Successfully",
        authorData: existingAuthor,
    });
});


exports.updateAuthor = catchAsyncErrors(async (req, res,next) => {
    const authorId = req.params.authorId;
    let {
    name,
    title,
    slug,
   } = req.body;

   const existingAuthor = await Author.findById(authorId);
    if (!existingAuthor) {
        return next(new ErrorHandler("Category Not Found", 400));
    }

    // Update Category details
  if (name) existingAuthor.name = name;
  if (slug) existingAuthor.slug = slug;
  if (title) existingAuthor.title = JSON.parse(title);

  if (req.files){

    const { thumbnail_image, banner_image, author_image } = req.files;
    if (thumbnail_image) {
        existingAuthor.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
      }
      if (banner_image) {
        existingAuthor.banner_image = `/images/${banner_image[0]?.filename}`;
      }
      if (author_image) {
        existingAuthor.author_image = `/images/${author_image[0]?.filename}`;
      }
  }

  await existingAuthor.save();

  res.status(200).json({
    success: true,
    message: "Author is Update Successfully",
    existingAuthor,
  })
})