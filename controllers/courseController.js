const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const Course = require("../models/courseModel");
const ErrorHandler = require("../utils/errorHandler");

exports.createCourse = catchAsyncErrors(async (req, res, next) => {
    console.log("Create Course Controller is Called")
    const {
        web_eng_title,
        web_eng_text,
        web_hin_title,
        web_hin_text,
    } = req.body

    console.log("The req.body value is:", req.body);

    // Web English Images URL
    let WebEngImageURL;
    if (req.files && req.files.web_eng_img){
        const {web_eng_img} = req.files;
        WebEngImageURL = `/images/${web_eng_img[0].filename}`;
    }

    // Web Hindi Images URL
    let WebHinImageURL;
    if (req.files && req.files.web_hin_img){
        const {web_hin_img} = req.files;
        WebHinImageURL = `/images/${web_hin_img[0].filename}`;
    }

    // web English Audio Url
    let WebEngAudioURL;
    if (req.files && req.files.web_eng_audio){
        const {web_eng_audio} = req.files;
        WebEngAudioURL = `/audios/${web_eng_audio[0].filename}`;
    }

    // Web hindi Audio URL
    let WebHinAudioURL;
    if (req.files && req.files.web_hin_audio){
        const {web_hin_audio} = req.files;
        WebHinAudioURL = `/audios/${web_hin_audio[0].filename}`;
    }

    // Create a Course List
    const course = await Course.create({
        web_eng_text,
        web_eng_title,
        web_eng_img: WebEngImageURL,
        web_eng_audio: WebEngAudioURL,
        web_hin_text,
        web_hin_title,
        web_hin_img: WebHinImageURL,
        web_hin_audio: WebHinAudioURL,
    })

    res.status(201).json({
        success:true,
        message: "Course is Created Successfully",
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