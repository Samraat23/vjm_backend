const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const HeroSlider = require("../../models/yugrishi_pooja_center/slider");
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















// Hero Slider 
exports.createHeroSlider = catchAsyncErrors(async (req, res, next) => {
    
    let { 
        name, 
        title,
        sequence,
        active 
    } = req.body;

    let iconImgURL;

    if (req.files) {
        const { icon_img } = req.files
        if (icon_img) {
            iconImgURL = `/images/${icon_img[0]?.filename}`
        }
    }
    
    const heroSlider = await HeroSlider.create({
      name,
      active,
      sequence,
      icon_img: iconImgURL,
      title: title && JSON.parse(title),
    });
    res.status(201).json({
      success: true,
      message: "Hero Slider is Created Successfuly",
      heroSlider,
    });
});


// GetAllHero Slider
exports.getAllHeroSlider = catchAsyncErrors(async (req, res, next) => {
    
    const url = process.env.SERVER_URL;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    
    const skip = (page - 1) * limit;
    
    let query = {};
    
    if (req.query.field && req.query.text) {

        const field = req.query.field;
        query.name = { $regex: req.query.text, $options: "i" };
    
    }
    
    if (req.query.active) {
      query.active = req.query.active === "true";
    }
  
    let heroSlidersData;
  
    if (req.query.exportData === "true") {
      heroSlidersData = await HeroSlider.find(query);
    } else {
      heroSlidersData = await HeroSlider.find(query)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });
    }

    const totalCount = await HeroSlider.find(query).countDocuments();
  
    if (!heroSlidersData) {
      return next(new ErrorHandler("No HeroSliders are Found to Fetched", 400));
    }


    for (let heroSliders of heroSlidersData) {
        if (heroSliders.icon_img) {
            heroSliders.icon_img = `${url}public${heroSliders.icon_img}`
        }
    }




  
    res.status(201).json({
      totalCount,
      heroSlidersData,
      currentPage: page,
      limit: limit,
      skip: skip,
      totalPage: Math.ceil(totalCount / limit),
      success: true,
      message: "HeroSliders are Fetched Successfuly",
    });
});

// Single Hero Slider

exports.getSingleHeroSlider = catchAsyncErrors(async (req, res, next) => {
    
    const url = process.env.SERVER_URL;
    const heroId = req.params.id;
    
    const existingHeroSlider = await HeroSlider.findById(heroId);

    console.log("existingHeroSlider",existingHeroSlider)
  
    if (!existingHeroSlider) {
      return next(new ErrorHandler("No hero found ", 404));
    }

    if (existingHeroSlider) {
        existingHeroSlider.icon_img
            ? (existingHeroSlider.icon_img = `${url}public${existingHeroSlider?.icon_img}`)
            : existingHeroSlider?.icon_img;
    }


    console.log("anscasbc",existingHeroSlider )
  
    res.status(201).json({
      success: true,
      message: "HeroSlider get successfuly",
      heroSlidersData: existingHeroSlider,
    });
});


exports.updateHeroSlider = catchAsyncErrors(async (req, res, next) => {
    const storyId = req.params.id;
    let { 
        name, 
        title,
        sequence,
        active  } = req.body;

    const existingHeroSlider = await HeroSlider.findById(storyId);
    if (!existingHeroSlider) {
        return next(new ErrorHandler("Hero is Not Found", 400));
    }


    // Update other fields only when active is false or normal updates
    if (title) existingHeroSlider.title = JSON.parse(title);
    if (name) existingHeroSlider.name = name;
    if (sequence) existingHeroSlider.sequence = sequence;
    if (active) existingHeroSlider.active = active;

    if (req.files) {
        const { icon_img } = req.files;
        if (icon_img) {
            existingHeroSlider.icon_img = `/images/${icon_img[0]?.filename}`;
        }
    }

    // Save updated HeroSlider
    await existingHeroSlider.save();

    res.status(200).json({
        success: true,
        message: "Hero Slider is Updated Successfully",
        existingHeroSlider,
    });
});

exports.getAllHeroSliderListForUser = catchAsyncErrors(async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const type = req.query.type || "web";
    const selectedLanguage = req.query.selectedLanguage || "en";
    let query = { active: true };

    const heroSliderList = await HeroSlider.find(query).sort({ sequence: 1 });

    const totalCount = await HeroSlider.countDocuments(query);

    // Format response data
    const formattedHeroList = heroSliderList.map((story) => {
        const formattedData = {
            icon_img: generateImageUrl(story?.icon_img),
        };

        if (type === "web") {
            formattedData.title = story?.title?.[selectedLanguage];
        } else if (type === "app") {
            formattedData.title = story?.title?.[selectedLanguage];
        }

        return formattedData;
    });


    res.status(200).json({
        success: true,
        message: "Hero data fetched successfully",
        totalHeroSlider: totalCount,
        data: formattedHeroList || [],
    });
});