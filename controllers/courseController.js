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

exports.getAllCourses = catchAsyncErrors(async (req, res, next) => {

    const course = await Course.find();

    res.status(200).json({
        success:true,
        course
    })
})


exports.getSingleCourse = catchAsyncErrors(async(req, res, next) => {
    const course = await Course.findById(req.params.id);

    if (!course){
         return next(new ErrorHandler("No, course are not Found", 404))
    }
    res.status(200).json({
        succuss:true,
        course
    })
})