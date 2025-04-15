const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const { CalenderModel } = require("../../models/calendar/calendar");
const ErrorHandler = require("../../utils/errorHandler");


//Controller to Create the Calendar
const createCalender = catchAsyncErrors(async (req, res, next) => {
    let {
        name,
        startDateTime,
        endDateTime,
        content,
        active,
    } = req.body;

    const existingCalender = await CalenderModel.findOne({
        name: name,
    });
    if (existingCalender) {
        return next(
            new ErrorHandler(
                "Calendar is Already Exists with Provided Name"
            )
        );
    }

    if(content) {
        if (content.title) {
            content.title = typeof content.title === "string" ? JSON.parse(content.title) : content.title;
        }
        if(content.shortDescription) {
            content.shortDescription = typeof content.shortDescription === "string" ? JSON.parse(content.shortDescription) : content.shortDescription;
        }
    }

    const Calender = await CalenderModel.create({
        name: name,
        startDateTime: startDateTime,
        endDateTime: endDateTime,
        content,
        active: active,
    });

    res.status(200).json({
        success: true,
        Calender,
        message: "Calendar is Created Successfully",
    });
});

// Controller To Get Calendar List
const getCalenderList = catchAsyncErrors(async (req, res, next) => {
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

    let calenderList;
    if (req.query.exportData === "true") {
        calenderList = await CalenderModel.find(query).sort({ createdAt: -1 });
    } else {
        calenderList = await CalenderModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }
    const totalCount = await CalenderModel.find(query).countDocuments();

    if (!calenderList) {
        return next(
            new ErrorHandler("No Calendar Entries are Found or Fetched", 400)
        );
    }


    res.status(200).json({
        success: true,
        message: "All Calendar Entries are Fetched Successfully",
        calenderList: calenderList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalCalenders: totalCount,
    });
});

// Controller To Get Single Calendar Entry
const getSingleCalender = catchAsyncErrors(async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const calenderId = req.params.calenderId;

    let existingCalender = await CalenderModel.findById(calenderId).lean();

    if (!existingCalender) {
        return next(new ErrorHandler(
            "Calendar Entry Doesn't Exist or Found",
            404
        ));
    }
    res.status(200).json({
        success: true,
        message: "Calendar Entry is Fetched Successfully",
        calenderData: existingCalender,
    });
});

const getUserCalendar = catchAsyncErrors(async (req, res, next) => {
    // const url = req.protocol + "://" + req.get("host");
    // const calenderId = req.params.calenderId;
    
    const language = req.query.selectedLanguage || "en"; 
    let existingCalender = await CalenderModel.find().lean();
    if (!existingCalender || existingCalender.length === 0) {
        return next(new ErrorHandler(
            "Calendar Entry Doesn't Exist or Found", 404));
    }
    
    const formattedData = existingCalender.map(calendar => {
        const filtered = {
            ...calendar,
            content: {}
        };
        
        
        if (calendar.content) {
            Object.keys(calendar.content).forEach(key => {
                if (calendar.content[key] && calendar.content[key][language]) {
                    filtered.content[key] = calendar.content[key][language];
                }
            });
        }
        
        return filtered;
    });
    
    res.status(200).json({
        success: true,
        message: "Calendar Entry is Fetched Successfully",
        calenderData: formattedData,
    });
});



//Controller To Update Calendar Entry
const updateCalender = catchAsyncErrors(async (req, res, next) => {
    const calenderId = req.params.calenderId;
    let {
        name,
        startDateTime,
        endDateTime,
        content,
        active,
    } = req.body;

    const existingCalender = await CalenderModel.findById(calenderId);
    if (!existingCalender) {
        return next(new ErrorHandler("Existing Calendar Entry is Not Found", 400));
    }

    if (name) existingCalender.name = name;
    if (startDateTime) existingCalender.startDateTime = startDateTime;
    if (endDateTime) existingCalender.endDateTime = endDateTime;
    if (active !== null && active !== undefined)
        existingCalender.active = active;
    if (content) {
        content = typeof content === "string" ? JSON.parse(content) : content;
        if (content.title) {
            content.title = typeof content.title === "string" ? JSON.parse(content.title) : content.title;
        }
        if (content.shortDescription) {
            content.shortDescription = typeof content.shortDescription === "string" ? JSON.parse(content.shortDescription) : content.shortDescription;
        }
        existingCalender.content = content;
    }

    await existingCalender.save();

    res.status(200).json({
        success: true,
        message: "Calendar Entry is Updated Successfully",
        Calender: existingCalender,
    });
});

module.exports = {
    createCalender,
    getCalenderList,
    getSingleCalender,
    updateCalender,
    getUserCalendar
};