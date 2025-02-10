const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const BookList = require("../../../models/publication/books/bookList");

exports.createBookList = catchAsyncErrors(async (req, res, next) => {
    let { title, slug, web, app } = req.body;
    const createdBookList = await BookList.create({
        title, slug, web, app
    })

    res.status(200).json({
        success: true,
        message: "Book List is Created Successfully",
        book,
    })
})