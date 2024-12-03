const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const Course = require("../models/courseModel");

exports.createCourse = catchAsyncErrors(async (req, res, next) => {
    const {
        web_eng_text,
        web_hin_text,
    } = req.body

    const course = await Course.create({
        web_eng_text,
        web_hin_text,
    })

    res.status(201).json({
        success:true,
        course
    })
})
