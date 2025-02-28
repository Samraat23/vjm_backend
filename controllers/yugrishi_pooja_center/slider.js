const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../utils/errorHandler");
const {SliderActivityModel,SliderIconModel} = require("../../models/yugrishi_pooja_center/slider")




























//Create controller for Activity

















exports.createSliderActivity=catchAsyncErrors(async (req, res, next) => {
    
    let {
        name,
        title,
        active
    } = req.body;


    let ActivityImgURL;

    if (req.files) {
        let { activity_img } = req.files
        if (activity_img) {
            ActivityImgURL = `/images/${activity_img[0]?.filename}`
        }
    } 

    const SliderActivityData= await SliderActivityModel.create({
        name,
        active,
        title: title ? JSON.parse(title) : undefined,
        activity_img:ActivityImgURL
    });

    res.status(200).json({
        success:true,
        message:"Yugrishi Pooja Slider Activity is Creaated Successfully",
        SliderActivity:SliderActivityData
    })

});

//Create controller for Icon Slider
exports.createSliderIcon=catchAsyncErrors(async (req, res, next) => {
    
    let {
        name,
        title,
        active
    } = req.body;


    let IconImgURL;

    if (req.files) {
        let { icon_img } = req.files
        if (icon_img) {
            IconImgURL = `/images/${icon_img[0]?.filename}`
        }
    } 

    const SliderIconData= await SliderIconModel.create({
        name,
        active,
        title: title ? JSON.parse(title) : undefined,
        icon_img:IconImgURL
    });

    res.status(200).json({
        success:true,
        message:"Yugrishi Pooja Slider Icon is Creaated Successfully",
        SliderIcon:SliderIconData
    })

});


// Controller To Get All Activity Yugrishi Pooja
exports.getAllSliderActivityList=catchAsyncErrors(async(req,res,next)=>{
    const url=process.env.SERVER_URL;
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

    let SliderActivityList;
    if (req.query.exportData === "true") {
        SliderActivityList = await SliderActivityModel.find(query);
    } else {
        SliderActivityList = await SliderActivityModel.find(query)
            .limit(limit)
            .skip(skip).sort({ createdAt: -1 });
    }
    const totalCount = await SliderActivityModel.find(query).countDocuments();

    if (!SliderActivityList) {
        return next(
            new ErrorHandler("No Yugrishi Pooja SliderActivity are Found or Fetched", 400)
        );
    }

    for (let SliderActivity of SliderActivityList) {
        if (SliderActivity.activity_img) {
            SliderActivity.activity_img = `${url}public${SliderActivity.activity_img}`
        }
    }

    res.status(200).json({
        success: true,
        message: "All Yugrishi Pooja SliderActivity List is Fetched Successfully",
        SliderActivityList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalActivitySlider: totalCount,
    });
});

// Controller To Get All Icon Yugrishi Pooja
exports.getAllSliderIconList=catchAsyncErrors(async(req,res,next)=>{
    const url=process.env.SERVER_URL;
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

    let SliderIconList;
    if (req.query.exportData === "true") {
        SliderIconList = await SliderIconModel.find(query);
    } else {
        SliderIconList = await SliderIconModel.find(query)
            .limit(limit)
            .skip(skip).sort({ createdAt: -1 });
    }
    const totalCount = await SliderIconModel.find(query).countDocuments();

    if (!SliderIconList) {
        return next(
            new ErrorHandler("No Yugrishi Pooja SliderIcon are Found or Fetched", 400)
        );
    }

    for (let SliderIcon of SliderActivityList) {
        if (SliderIcon.icon_img) {
            SliderIcon.icon_img = `${url}public${SliderIcon.icon_img}`
        }
    }

    res.status(200).json({
        success: true,
        message: "All Yugrishi Pooja SliderIcon List is Fetched Successfully",
        SliderActivityList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalActivitySlider: totalCount,
    });
});

// Controller To Get the Single Yugrishi Pooja Activity Slider
exports.getSingleSliderActivity = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const ActivityId = req.params.ActivityId;

    //finding the existing user from the database by user_ID
    const existingSliderActivity = await SliderActivityModel.findById(ActivityId).lean();

    if (!existingSliderActivity) {
        return new ErrorHandler("Yugrishi Pooja SliderActivity Doesn't Existing or Found", 404);
    }

    if (existingSliderActivity) {
        existingSliderActivity.activity_img
            ? (existingSliderActivity.activity_img = `${url}public${existingSliderActivity?.activity_img}`)
            : existingSliderActivity?.activity_img;
    }

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja SliderActivity is Fetched Successfully",
        SliderActivityData: existingSliderActivity
    });
});

// Controller To Get the Single Yugrishi Pooja Icon Slider
exports.getSingleSliderIcon = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const IconId = req.params.IconId;

    //finding the existing user from the database by user_ID
    const existingSliderIcon = await SliderIconModel.findById(IconId).lean();

    if (!existingSliderIcon) {
        return new ErrorHandler("Yugrishi Pooja SliderActivity Doesn't Existing or Found", 404);
    }

    if (existingSliderIcon) {
        existingSliderIcon.icon_img
            ? (existingSliderIcon.icon_img = `${url}public${existingSliderIcon?.icon_img}`)
            : existingSliderIcon?.icon_img;
    }

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja SliderIcon is Fetched Successfully",
        SliderIconData: existingSliderIcon
    });
});



//Controller To Update Yugrishi Pooja Activity Slider
exports.updateSliderActivity = catchAsyncErrors(async (req, res, next) => {
    const ActivityId = req.params.ActivityId;
    let {
        name,
        title
    } = req.body;

    // Fetch the existing Category
    const existingSliderActivity = await SliderActivityModel.findById(ActivityId);
    if (!existingSliderActivity) {
        return next(new ErrorHandler("Activity Not Found", 400));
    }

    // Update Category details
    if (name) existingSliderActivity.name = name;
    if (title) existingSliderActivity.title=title;

    if (req.files) {
        const {activity_img} = req.files;
        if (activity_img) {
            existingSliderActivity.activity_img = `/images/${activity_img[0]?.filename}`;
        }
    }

    //save updated slider activity
    await existingSliderActivity.save();

    res.status(200).json({
        success:true,
        message:"Yugrishi Slider Activity is Updated Successfully",
        existingSliderActivity
    });
});


//Controller To Update Yugrishi Pooja Icon Slider
exports.updateSliderIcon = catchAsyncErrors(async (req, res, next) => {
    const IconId = req.params.IconId;
    let {
        name,
        title
    } = req.body;

    // Fetch the existing Category
    const existingSliderIcon = await SliderIconModel.findById(IconId);
    if (!existingSliderIcon) {
        return next(new ErrorHandler("Icon Not Found", 400));
    }

    // Update Category details
    if (name) existingSliderIcon.name = name;
    if (title) existingSliderIcon.title=title;

    if (req.files) {
        const { icon_img } = req.files;
        if (icon_img) {
            existingSliderIcon.icon_img = `/images/${icon_img[0]?.filename}`;
        }
    }

    //save updated slider activity
    await existingSliderIcon.save();

    res.status(200).json({
        success:true,
        message:"Yugrishi Slider Icon is Updated Successfully",
        existingSliderIcon
    });
});


// get all slider activity user controller
exports.getAllSliderActivityListUser=catchAsyncErrors(async (req,res,next)=>{
    const page=parseInt(req.query.page)||1;
    const limit=parseInt(req.query.limit)||4;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const skip = (page - 1) * limit;
    let query = { active: true, [`${type}.active`]: true };

    const SliderActivityList = await SliderActivityModel.find(query).limit(limit)
    .skip(skip);

    const totalCount = await SliderActivityModel.countDocuments(query);

    //format response data
    const formattedSliderActivityList =SliderActivityList.map((story)=>{
        const formattedData={
            activity_img: generateImageUrl(story?.activity_img),
        };

        formattedData.title=story?.title;
        formattedData.name=story?.name;

        return formattedData;
    });

        const paginatedList = formattedSliderActivityList.slice(skip, skip + limit);

        res.status(200).json({
            success: true,
            message: "News Slider Activity data fetched successfully",
            featuredStoriesList: paginatedList,
            currentPage: page,
            limit: limit,
            skip: skip,
            totalPage: Math.ceil(totalCount / limit),
            totalFeaturedStories: totalCount,
            data: formattedSliderActivityList || [],
        });
});

// get all slider activity user controller
exports.getAllSliderIconListUser=catchAsyncErrors(async (req,res,next)=>{
    const page=parseInt(req.query.page)||1;
    const limit=parseInt(req.query.limit)||4;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const skip = (page - 1) * limit;
    let query = { active: true, [`${type}.active`]: true };

    const SliderIconList = await SliderIconModel.find(query).limit(limit)
    .skip(skip);

    const totalCount = await SliderIconModel.countDocuments(query);

    //format response data
    const formattedSliderIconList =SliderIconList.map((story)=>{
        const formattedData={
            icon_img: generateImageUrl(story?.icon_img),
        };

        formattedData.title=story?.title;
        formattedData.name=story?.name;

        return formattedData;
    });

        const paginatedList = formattedSliderIconList.slice(skip, skip + limit);

        res.status(200).json({
            success: true,
            message: "News Slider Icon data fetched successfully",
            featuredStoriesList: paginatedList,
            currentPage: page,
            limit: limit,
            skip: skip,
            totalPage: Math.ceil(totalCount / limit),
            totalFeaturedStories: totalCount,
            data: formattedSliderActivityList || [],
        });
});



