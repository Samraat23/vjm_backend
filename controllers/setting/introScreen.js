const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const { IntroScreenModel } = require("../../models/setting/introScreen");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");

// Create Intro Screen
const createIntroScreen = catchAsyncErrors(async (req, res, next) => {
    const { title, description, sequence, active } = req.body;
    let imageURL;
    if (req.files) {
        const { image } = req.files;
        if (image) {
            imageURL = image[0]?.key;
        }
    }

    const newIntroScreen = await IntroScreenModel.create({
        title : title && JSON.parse(title),
        description: description && JSON.parse(description),
        image: imageURL,
        sequence,
    });

    res.status(201).json({
        success: true,
        message: "Intro screen created successfully",
        introScreen: newIntroScreen,
    });
});

// Get All Intro Screens (with Pagination, Filtering, and Search)
const getIntroScreens = catchAsyncErrors(async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = {};

    // Filtering
    if (req.query.active) {
        query.active = req.query.active === "true";
    }

    // Search
    if (req.query.field && req.query.text) {
        const field = req.query.field;
        query[`${field}.en`] = { $regex: req.query.text, $options: "i" };
    }

    const total = await IntroScreenModel.countDocuments(query);

    const introScreens = await IntroScreenModel.find(query)
    .skip(skip)
    .limit(limit)
    .sort({ sequence: 1 });

    console.log("Fetched introScreens:", introScreens);

// Use Promise.all to update image URLs
const updatedIntroScreens = await Promise.all(
  introScreens.map(async (screen) => {
    if (screen?.image) {
      screen.image = await getFullS3Url(screen.image);
    }
    return screen;
  })
);

console.log("Updated introScreens:", updatedIntroScreens);

res.status(200).json({
  success: true,
  introScreens: updatedIntroScreens,
  currentPage: page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});
});

// Get Single Intro Screen by ID
const getSingleIntroScreen = catchAsyncErrors(async (req, res, next) => {
    const id = req.params.id;

    const introScreen = await IntroScreenModel.findById(id);

    if (!introScreen) {
        return next(new ErrorHandler("Intro screen not found", 404));
    }

    if (introScreen?.image) {
        introScreen.image = await getFullS3Url(
            introScreen.image
        );
      }

      console.log("introScreenintroScreen",introScreen)

    res.status(200).json({
        success: true,
        introScreen,
    });
});

// Update Intro Screen
const updateIntroScreen = catchAsyncErrors(async (req, res, next) => {
    const { id } = req.params;
    console.log("req.body", req.body)
    let {
        title, description, sequence, active
    } = req.body


    

    const existingIntro = await IntroScreenModel.findById(id);

    if (!existingIntro) {
        return next(new ErrorHandler("Intro screen not found", 404));
    }

    if (title) existingIntro.title = JSON.parse(title);
    if (description) existingIntro.description = JSON.parse(description);
    if (sequence) existingIntro.sequence = sequence;
    if (active)
        existingIntro.active = active;

    let imageURL = existingIntro.image;
    if (req.files) {
        imageURL = req.files[0]?.key;
    }



    res.status(200).json({
        success: true,
        message: "Intro screen updated successfully",
        introScreen: existingIntro,
    });
});

// Delete Intro Screen
const deleteIntroScreen = catchAsyncErrors(async (req, res, next) => {
    const { id } = req.params;

    const deleted = await IntroScreenModel.findByIdAndDelete(id);

    if (!deleted) {
        return next(new ErrorHandler("Intro screen not found", 404));
    }

    res.status(200).json({
        success: true,
        message: "Intro screen deleted successfully",
    });
});




// Get Single 
const getIntroScreenForUser = catchAsyncErrors(async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage || "en";

    const introScreen = await IntroScreenModel.find()

    if (!introScreen) {
        return next(new ErrorHandler("Intro screen not found", 404));
    }



    const formattedIntroScreen = await Promise.all(introScreen?.map(async (screen) => {
       
        const formattedData = {
            ...screen._doc,
            title:screen?.title[selectedLanguage],
            description:screen?.description[selectedLanguage],
            image:  await getFullS3Url(screen?.image),
        }
        return formattedData;
    }));


      console.log("introScreenintroScreen",introScreen)

    res.status(200).json({
        success: true,
        data:formattedIntroScreen,
    });
});

module.exports = {
    createIntroScreen,
    getIntroScreens,
    getSingleIntroScreen,
    updateIntroScreen,
    deleteIntroScreen,
    getIntroScreenForUser,
};
