const catchAsyncErrors = require("../middlewares/catchAsyncErrors")
const {
    Events,
    UserData,

} = require("../models/eventModel")
const ErrorHandler = require("../utils/errorHandler")

exports.createEvent = catchAsyncErrors(async (req, res, next) => {

    console.log("this is a req.body data", req.body);
    const events = await Events.create(req.body)

    res.status(200).json({
        success:true,
        events,
    })

})