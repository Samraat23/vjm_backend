const catchAsyncErrors = require("../middlewares/catchAsyncErrors")
const {
    Events,
    UserData,

} = require("../models/eventModel")
const ErrorHandler = require("../utils/errorHandler")

exports.createEvent = catchAsyncErrors(async (req, res, next) => {

    const events = await Events.create(req.body)

    res.status(200).json({
        success:true,
        events,
    })
})

exports.updateEvent = catchAsyncErrors(async (req, res, next) => {

    
    let event = await Events.findById(req.params.id);

    if (!event){
        return next(new ErrorHandler("no event found",404))
    }

    event = await Events.findByIdAndUpdate(req.params.id,req.body, {
        new:true, 
        runValidators:true,
        useFindAndModify:false,
    })

    res.status(200).json({
        success:true,
        event,
    })
})