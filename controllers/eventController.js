const catchAsyncErrors = require("../middlewares/catchAsyncErrors")
const {
    Events,
    UserData,

} = require("../models/eventModel")
const ErrorHandler = require("../utils/errorHandler")

exports.createEvent = catchAsyncErrors(async (req, res, next) => {

    const {
        title,
        shortdescription,
        start_Date,
        eventType,
        isPaid,
        eventSchedule,
    } = req.body;

    let bannerImageURL;
    if(req.files && req.files.banner_image){
        const {banner_image} = req.files;
        bannerImageURL = `/images/${banner_image[0].filename}`;
    }

    const events = await Events.create({
        title,
        shortdescription,
        start_Date,
        eventType,
        isPaid,
        eventSchedule,
        banner_image: bannerImageURL
    })

    res.status(200).json({
        success: true,
        events,
    })
})

exports.updateEvent = catchAsyncErrors(async (req, res, next) => {


    let event = await Events.findById(req.params.id);

    if (!event) {
        return next(new ErrorHandler("no event found", 404))
    }

    event = await Events.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
        useFindAndModify: false,
    })

    res.status(200).json({
        success: true,
        event,
    })
})

exports.getAllEvent = catchAsyncErrors(async (req, res, next) => {

    const event = await Events.find()
    const totalCount = await Events.find().countDocuments()
    console.log("This is a Toltal count", totalCount)


    res.status(200).json({
        success: true,
        totalCount,
        event,
    })

})

exports.getSingleEvent = catchAsyncErrors(async (req, res, next) => {

    const event = await Events.findById(req.params.id);

    if (!event) {
        return next(new ErrorHandler("Not Found"), 404);
    }

    res.status(200).json({
        succuss: true,
        event,
    })
})

exports.deleteEvent = catchAsyncErrors(async (req, res, next) => {
    console.log("req.params.id 1", req.params.id)
    await Events.findByIdAndDelete(req.params.id)

    res.status(200).json({
        success: true,
        message: "Deleted Succefully"
    })

})




exports.createEventUser = catchAsyncErrors(async (req, res, next) => {
    const user = await UserData.create(req.body)

    res.status(200).json({
        success: true,
        user,
    })
})
exports.updateEventUser = catchAsyncErrors(async (req, res, next) => {

    let user = await UserData.findById(req.params.id);

    if (!user) {
        return next(new ErrorHandler("no event found", 404))
    }

    user = await UserData.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
        useFindAndModify: false,
    })

    res.status(200).json({
        success: true,
        user,
    })

})

exports.getAllEventUser = catchAsyncErrors(async (req, res, next) => {

    const user = await UserData.find()
    const totalEvent = await UserData.find().countDocuments()

    res.status(200).json({
        succuss: true,
        totalEvent,
        user,
    })

})

exports.getSingleEventUser = catchAsyncErrors(async (req, res, next) => {

    const user = await UserData.findById(req.params.id);

    if (!user) {
        return next(new ErrorHandler("Not Found"), 404);
    }

    res.status(200).json({
        succuss: true,
        user,
    })
})

exports.deleteEventUser = catchAsyncErrors(async (req, res, next) => {
    console.log("req.params.id 1", req.params.id)
    await UserData.findByIdAndDelete(req.params.id)

    res.status(200).json({
        success: true,
        message: "Deleted Succefully"
    })

})