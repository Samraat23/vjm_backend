
const { galleryModel } = require("../../../../models/events/monthly/utils/gallery");
const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");
const { MonthlyEvent } = require("../../../../models/events/monthly/list");


// Controller to Create the Gallery 
const createGallery = catchAsyncErrors(async (req, res, next) => {
   
    let {
        name,
        sequence,
        eventId,
        active,
    } = req.body;

    let galleryImageURL;

    if (req.files) {
        const {galleryImage} = req.files;

        if (galleryImage) {
            galleryImageURL = galleryImage[0]?.key;
        }
    }

    const existingGallery = await galleryModel.findOne({
        name: name,
    });
    if (existingGallery) {
        return next(
            new ErrorHandler(
                "Gallery is Already Exists with Provided Name"
            )
        );
    }

    const gallery = await galleryModel.create({
        name: name,
        galleryImage: galleryImageURL,
        sequence: sequence,
        eventId: eventId,
        active: active,
    });

    res.status(200).json({
        success: true,
        gallery,
        message: "Gallery is Created Successfully",
    });
});


// Controller To Get Gallery List
const getGalleryList = catchAsyncErrors(async (req, res, next) => {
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

    let galleryList;
    if (req.query.exportData === "true") {
        galleryList = await galleryModel.find(query).sort({ createdAt: -1 });
    } else {
        galleryList = await galleryModel.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }
    const totalCount = await galleryModel.find(query).countDocuments();

    if (!galleryList) {
        return next(
            new ErrorHandler("No Gallery List are Found or Fetched", 400)
        );
    }

    for (let galleryData of galleryList) {
        if (galleryData?.galleryImage) {
            galleryData.galleryImage = await getFullS3Url(galleryData.galleryImage);
        }
    }
    
    res.status(200).json({
        success: true,
        message: "All Gallery List is Fetched Successfully",
        galleryList: galleryList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalGalleries: totalCount,
    });
});


// Controller To Get Single Gallery
const getSingleGallery = catchAsyncErrors(async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const galleryId = req.params.galleryId;
  
    let existingGallery = await galleryModel.findById(galleryId).lean();
  
    if (!existingGallery) {
      return next(new ErrorHandler(
        "Gallery Doesn't Exist or Found",
        404
      ));
    }

    if (existingGallery?.galleryImage) {
        existingGallery.galleryImage = await getFullS3Url(existingGallery.galleryImage);
    }
  
    res.status(200).json({
      success: true,
      message: "Gallery is Fetched Successfully",
      galleryData: existingGallery,
    });
});
  

// Controller To Update Gallery
const updateGallery = catchAsyncErrors(async (req, res, next) => {
    const galleryId = req.params.galleryId;
    let {
      name,
      sequence,
      eventId,
      active,
    } = req.body;
  
    const existingGallery = await galleryModel.findById(galleryId);
    if (!existingGallery) {
      return next(new ErrorHandler("Existing Gallery is Not Found", 400));
    }
  
    // Handle file upload if exists
    let galleryImageURL = existingGallery.galleryImage;
    if (req.files) {
        const {galleryImage} = req.files;
        if (galleryImage) {
            galleryImageURL = galleryImage[0]?.key;
        }
    }

    // Update Gallery Details
    if (name) existingGallery.name = name;
    if (sequence) existingGallery.sequence = sequence;
    if (eventId) existingGallery.eventId = eventId;
    if (active !== null && active !== undefined)
      existingGallery.active = active;
    if (galleryImageURL) existingGallery.galleryImage = galleryImageURL;
  
  
    await existingGallery.save();
  
    res.status(200).json({
      success: true,
      message: "Gallery is Updated Successfully",
      gallery: existingGallery,
    });
});

//Controller For User of Gallery Events
const getUserGallery = catchAsyncErrors(async (req, res, next) => {


    const slug = req.params.slug;

    const existingMonthlyEvent = await MonthlyEvent.findOne({slug: slug});
    console.log("The existingMonth Event Value is:", existingMonthlyEvent);

    if(!existingMonthlyEvent){
        return next(new ErrorHandler("No Monthly Event is Found with the Provided slug"), 404);
    }

    const selectedLanguage = req.query.selectedLanguage || "en";
    // const evendId = "67ecc794d5397fca82dad310"

    const query = {
        eventId: existingMonthlyEvent?._id,
        active: true,
    }

    const galleries = await galleryModel.find(query).lean();


    if (!galleries) {
        return next(
            new ErrorHandler("NO Galleries Events is Found or Fetched", 404)
        );
    }

    const formattedGalleryEvent = await Promise.all(galleries?.map(async (Gallery) => {
       
        const formattedData = {
            ...Gallery,
            name:Gallery?.name,
            galleryImage: Gallery?.galleryImage ? await getFullS3Url(Gallery?.galleryImage) : undefined,
        }
        return formattedData;
    }));

    res.status(200).json({
        success: true,
        message: "Gallery Events fetched for User Succesfully",
        GalleryEventUserData: formattedGalleryEvent
    })
});
  
module.exports = {
    createGallery,
    getGalleryList,
    getSingleGallery,
    updateGallery,
    getUserGallery
};