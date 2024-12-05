const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const Course = require("../models/courseModel");
const ErrorHandler = require("../utils/errorHandler");

exports.createCourse = catchAsyncErrors(async (req, res, next) => {
    const {
        web_eng_title,
        web_hin_title,
        web_eng_text,
        web_hin_text,
    } = req.body

    let imageURL;
    console.log("State");
    if (req.files && req.files.web_eng_image){
        const {web_eng_image} = req.files;
        console.log("Sate ")
        console.log("The Web eng image is", web_eng_image); 
    }
    const course = await Course.create({
        web_eng_text,
        web_hin_text,
        web_eng_title,
        web_hin_title,
    })

    res.status(201).json({
        success:true,
        course
    })
})

exports.getAllCourses = catchAsyncErrors(async (req, res, next) => {

    const course = await Course.find();
    const totalCount = await Course.find({}).countDocuments();
    console.log("This is a TotalCount", totalCount);

    res.status(200).json({
        success:true,
        course,
        totalCount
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


exports.updateSingleCourse = catchAsyncErrors(async(req, res, next) => {
    let course = await Course.findById(req.params.id);

    if (!course){
        return next(new ErrorHandler("no course found", 404))
    }
    course = await Course.findByIdAndUpdate(req.params.id, req.body, {new:true, runValidators:true, useFindAndModify:false})
    res.status(200).json({
        succuss:true,
        course
    })
})

exports.deleteSingleCourse = catchAsyncErrors(async(req,res,next) => {
    let course = await Course.findById(req.params.id);

    if (!course){
        return next(new ErrorHandler("no course found", 404))
    }

    await course.deleteOne();

    res.status(200).json({
        success:true,
        massage:"Course Deleted Succefully"
    })
})