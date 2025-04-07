const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");
const { UpcomingProgram } = require("../../../../models/events/monthly/utils/upcomingProgram");
const { MonthlyEvent } = require("../../../../models/events/monthly/list");

//Controller to Create the Upcoming Program
const createUpcomingProgram = catchAsyncErrors(async (req, res, next) => {
    let {
        name,
        link,
        sequence,
        dateTime,
        program,
        eventId,
        active,
    } = req.body;

    const existingUpcomingProgram = await UpcomingProgram.findOne({
        name: name,
    });
    if (existingUpcomingProgram) {
        return next(
            new ErrorHandler(
                "Upcoming Program List is Already Exists with Provided Name"
            )
        );
    }

    const upcomingProgram = await UpcomingProgram.create({
        name: name,
        link: link,
        dateTime: dateTime,
        sequence: sequence,
        eventId: eventId,
        active: active,
        program: program && JSON.parse(program)
    });

    res.status(200).json({
        success: true,
        upcomingProgram,
        message: "Upcoming Program List is Created Successfully",
    });
});


// Controller To Get Upcoming Program List
const getUpcomingProgramList = catchAsyncErrors(async (req, res, next) => {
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

    let upcomingProgramList;
    if (req.query.exportData === "true") {
        upcomingProgramList = await UpcomingProgram.find(query).sort({ createdAt: -1 });
    } else {
        upcomingProgramList = await UpcomingProgram.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }
    const totalCount = await UpcomingProgram.find(query).countDocuments();

    if (!upcomingProgramList) {
        return next(
            new ErrorHandler("No Upcoming Program List are Found or Fetched", 400)
        );
    }

    for (let programData of upcomingProgramList) {
        if (programData?.programImage) {
            programData.programImage = await getFullS3Url(programData.programImage);
        }
    }

    res.status(200).json({
        success: true,
        message: "All Upcoming Program List is Fetched Successfully",
        upcomingProgramList: upcomingProgramList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalUpcomingPrograms: totalCount,
    });
});


// Controller To Get Single Upcoming Program
const getSingleUpcomingProgram = catchAsyncErrors(async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const programId = req.params.programId;

    let existingUpcomingProgram = await UpcomingProgram.findById(programId).lean();

    if (!existingUpcomingProgram) {
        return next(new ErrorHandler(
            "Upcoming Program Doesn't Exist or Found",
            404
        ));
    }

    res.status(200).json({
        success: true,
        message: "Upcoming Program is Fetched Successfully",
        upcomingProgramData: existingUpcomingProgram,
    });
});

//Controller To Update Upcoming Program
const updateUpcomingProgram = catchAsyncErrors(async (req, res, next) => {
    const programId = req.params.programId;
    let {
        name,
        link,
        sequence,
        dateTime,
        program,
        eventId,
        active,
    } = req.body;

    
    const existingUpcomingProgram = await UpcomingProgram.findById(programId);
    if (!existingUpcomingProgram) {
        return next(new ErrorHandler("Existing Upcoming Program is Not Found", 400));
    }


    
    if (name) existingUpcomingProgram.name = name;
    if (link) existingUpcomingProgram.link = link;
    if (dateTime) existingUpcomingProgram.dateTime = dateTime;
    if (sequence) existingUpcomingProgram.sequence = sequence;
    if (eventId) existingUpcomingProgram.eventId = eventId;
    if (active !== null && active !== undefined)
        existingUpcomingProgram.active = active;
    if (program) existingUpcomingProgram.program = JSON.parse(program);

    await existingUpcomingProgram.save();

    res.status(200).json({
        success: true,
        message: "Upcoming Program is Updated Successfully",
        upcomingProgram: existingUpcomingProgram,
    });
});

//Controller For User of Upcoming Programs
const getUserUpcomingProgram = catchAsyncErrors(async (req, res, next) => {
    const slug = req.params.slug;

    const existingMonthlyEvent = await MonthlyEvent.findOne({slug: slug});
    console.log("The existingMonth Event Value is:", existingMonthlyEvent);

    if(!existingMonthlyEvent){
        return next(new ErrorHandler("No Monthly Event is Found with the Provided slug"), 404);
    }

    const selectedLanguage = req.query.selectedLanguage || "en";

    const query = {
        eventId: existingMonthlyEvent?._id,
        active: true,
    }

    const upcomingPrograms = await UpcomingProgram.find(query).lean();

    if (!upcomingPrograms) {
        return next(
            new ErrorHandler("NO Upcoming Programs Found or Fetched", 404)
        );
    }

    const formattedUpcomingPrograms = await Promise.all(upcomingPrograms?.map(async (program) => {
        console.log("The Upcoming Program value is:", program)
        const formattedData = {
            ...program,
            link: program?.link,
            dateTime: program?.dateTime,
            sequence: program?.sequence,
            program: {
                title: program?.program?.title[selectedLanguage] || "",
                location: program?.program?.location[selectedLanguage] || "",
                date: program?.program?.date[selectedLanguage] || "",
                time: program?.program?.time[selectedLanguage] || "",
            }
        }
        return formattedData;
    }));

    res.status(200).json({
        success: true,
        message: "Upcoming Programs fetched for User Successfully",
        UpcomingProgramsUserData: formattedUpcomingPrograms
    })
});

module.exports = {
    createUpcomingProgram,
    getUpcomingProgramList,
    getSingleUpcomingProgram,
    updateUpcomingProgram,
    getUserUpcomingProgram
};