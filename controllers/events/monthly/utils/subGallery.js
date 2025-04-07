

const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const { SubGalleryModel } = require("../../../../models/events/monthly/utils/subGalleryEvent");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");


// Controller to Create the SubGallery 
const createSubGallery = catchAsyncErrors(async (req, res, next) => {
    console.log("req.body", req.body)
    let {
        name,
        type,
        value,
        sequence,
        eventId,
        subEventId,
        active,
    } = req.body;

    const existingSubGallery = await SubGalleryModel.findOne({
        name: name,
    });
    if (existingSubGallery) {
        return next(
            new ErrorHandler(
                "SubGallery is Already Exists with Provided Name"
            )
        );
    }

    const subGallery = await SubGalleryModel.create({
        name: name,
        value: value,
        type: type,
        sequence: sequence,
        eventId: eventId,
        subEventId: subEventId,
        active: active,
    });

    res.status(200).json({
        success: true,
        subGallery,
        message: "SubGallery is Created Successfully",
    });
});


// Controller To Get SubGallery List
const getSubGalleryList = catchAsyncErrors(async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;
    const subEventId = req.params.subEventId;
  
    const query = {
      subEventId: subEventId,
    };
  
    let monthlyEventSubGalleryList = await SubGalleryModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  
    const totalCount = await SubGalleryModel.find(query).countDocuments();
  
    if (!monthlyEventSubGalleryList) {
      return next(
        new ErrorHandler(
          "No Monthly  Event sub Gallery List are Found or Fetched",
          400
        )
      );
    }
  

    res.status(200).json({
      success: true,
      message: "All Monthly  Event sub Gallery List is Fetched Successfully",
      monthlyEventSubGalleryList,
      currentPage: page,
      limit: limit,
      skip: skip,
      totalPage: Math.ceil(totalCount / limit),
      totalMonthlyEventSubGallery: totalCount,
    });
  });


// Controller To Get Single SubGallery
const getSingleSubGallery = catchAsyncErrors(
    async (req, res, next) => {
      const subGalleryId = req.params.subGalleryId;
  
      let existingEventSubGallery = await SubGalleryModel.findById(
        subGalleryId
      ).lean();
  
      if (!existingEventSubGallery) {
        return new ErrorHandler(
          "Monthly  Event Sub Gallery List Doesn't Existing or Found",
          404
        );
      }
  
      res.status(200).json({
        success: true,
        message: "Monthly  Event Sub Gallery List is Fetched Successfully",
        eventSubGalleryData: existingEventSubGallery,
      });
    }
  );
  

// Controller To Update SubGallery
const updateSubGallery = catchAsyncErrors(async (req, res, next) => {
    const subGalleryId = req.params.subGalleryId;
    let {
      name,
      sequence,
      eventId,
      subEventId,
      type,
      active,
    } = req.body;
  
    const existingSubGallery = await SubGalleryModel.findById(subGalleryId);
    if (!existingSubGallery) {
      return next(new ErrorHandler("Existing SubGallery is Not Found", 400));
    }
  
    // Handle file upload if exists
    let valueURL = existingSubGallery.subGalleryImage;
    if (req.files) {
        const {value} = req.files;
        if (value) {
            valueURL = value[0]?.key;
        }
    }

    // Update SubGallery Details
    if (name) existingSubGallery.name = name;
    if (type) existingSubGallery.type = type;
    if (sequence) existingSubGallery.sequence = sequence;
    if (eventId) existingSubGallery.eventId = eventId;
    if (subEventId) existingSubGallery.subEventId = subEventId;
    if (active !== null && active !== undefined)
      existingSubGallery.active = active;
    if (valueURL) existingSubGallery.value = valueURL;
  
  
    await existingSubGallery.save();
  
    res.status(200).json({
      success: true,
      message: "SubGallery is Updated Successfully",
      subGallery: existingSubGallery,
    });
});

//Controller For User of SubGallery Events
const getUserSubGallery = catchAsyncErrors(async (req, res, next) => {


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

    const galleries = await subGalleryModel.find(query).lean();


    if (!galleries) {
        return next(
            new ErrorHandler("NO Galleries Events is Found or Fetched", 404)
        );
    }

    const formattedSubGalleryEvent = await Promise.all(galleries?.map(async (SubGallery) => {
       
        const formattedData = {
            ...SubGallery,
            name:SubGallery?.name,
            subGalleryImage: SubGallery?.subGalleryImage ? await getFullS3Url(SubGallery?.subGalleryImage) : undefined,
        }
        return formattedData;
    }));

    res.status(200).json({
        success: true,
        message: "SubGallery Events fetched for User Succesfully",
        SubGalleryEventUserData: formattedSubGalleryEvent
    })
});
  
module.exports = {
    createSubGallery,
    getSubGalleryList,
    getSingleSubGallery,
    updateSubGallery,
    getUserSubGallery
};