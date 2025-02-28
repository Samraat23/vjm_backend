const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const sliderModel = require("../../models/yugrishi_pooja_center/slider");
const ErrorHandler = require("../../utils/errorHandler");

//Create controller for Activity
exports.createSliderActivity=catchAsyncErrors(async (req, res, next) => {
    let {
        name,
        title
    } = req.body;

    const {activity_img} = req.files;

    const existingSliderActivity=await sliderModel.findOne({
        name:name,
    });
    if(existingSliderActivity){
        return next(
            new ErrorHandler(
                "Yugrishi Pooja Slider Activity is Already Exists with Provided Name or Slug"
            )
        );
    }


    const SliderActivity=await sliderModel.create({
        name:name,
        title:title,
    });

    req.status(200).json({
        success:true,
        SliderActivity,
        message:"Yugrishi Pooja SliderActivity is Creaated Successfully",
    })

});

// Controller To Get Activity Yugrishi Pooja
exports.getSliderActivityList=catchAsyncErrors(async(req,res,next)=>{
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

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
        SliderActivityList = await sliderModel.find(query);
    } else {
        SliderActivityList = await sliderModel.find(query)
            .limit(limit).populate({
                path: "tags",
            })
            .skip(skip).sort({ createdAt: -1 });
    }
    const totalCount = await sliderModel.find(query).countDocuments();

    if (!SliderActivityList) {
        return next(
            new ErrorHandler("No Yugrishi Pooja SliderActivity are Found or Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All Yugrishi Pooja SliderActivity List is Fetched Successfully",
        SliderActivityList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalPoojaCategory: totalCount,
    });
});

// Controller To Get the Single Yugrishi Pooja Activity Slider
exports.getSinglePoojaCategory = catchAsyncErrors(async (req, res, next) => {
    const categoryId = req.params.categoryId;
    const existingSliderActivity = await sliderModel.findById(categoryId).lean().populate({
        path: "tags"
    });

    if (!existingSliderActivity) {
        return new ErrorHandler("Yugrishi Pooja SliderActivity Doesn't Existing or Found", 404);
    }

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja SliderActivity is Fetched Successfully",
        categoryData: existingCategory,
    });
});


