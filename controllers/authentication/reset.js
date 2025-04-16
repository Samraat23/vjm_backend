const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const ResetModel = require("../../models/authentication/reset");
const { cleanS3Path } = require("../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");


//create and update the Reset page 
const createOrUpdateResetPage = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, customCode, web, app ,seoImage, logoImage} = req.body;

    // Check if web and app are strings before parsing
    if (typeof web === 'string') {
      try {
        web = JSON.parse(web);
      } catch (error) {
        return next(new ErrorHandler("Invalid web data format", 400));
      }
    }

    if (typeof app === 'string') {
      try {
        app = JSON.parse(app);
      } catch (error) {
        return next(new ErrorHandler("Invalid app data format", 400));
      }
    }

    const cleanedLogoImage = cleanS3Path(logoImage);

    const cleanedSeoImage = cleanS3Path(seoImage);

    const resetPage = await ResetModel.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          customCode,
          seoImage: cleanedSeoImage,
          logoImage: cleanedLogoImage,
          web: {
            title: web?.title || {},
            description: web?.description || {},
          },
          app: {
            title: app?.title || {},
            description: app?.description || {},
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Reset Page Data Updated Successfully",
      data: resetPage,
    });
  }
);


//get Reset page data
const getResetPage = catchAsyncErrors(async (req, res, next) => {

  const resetPage = await ResetModel.findOne({});

  if (!resetPage) {
    return res.status(200).json({
      success: true,
      message: "No Reset Page Data Found",
      data: {},
    });
  }

  if (resetPage.logoImage) {
    resetPage.logoImage = await getFullS3Url(resetPage.logoImage);
  }

   if (resetPage.seoImage) {
    resetPage.seoImage = await getFullS3Url(resetPage.seoImage);
          }

  res.status(200).json({
    success: true,
    message: "Reset Page Fetched Successfully",
    data: resetPage || {},
  });
});


// For User End (frontend) Reset page
const getResetPageForUser = catchAsyncErrors(async (req, res, next) => {
  const language = req.query.selectedLanguage || "en";
  const resetPage = await ResetModel.findOne({});

  if (!resetPage) {
    return next(
      new ErrorHandler("NO Reset Page Data is Found or Fetched", 404)
    );
  }


  let logoImage = null;
  if (resetPage.logoImage) {
    logoImage = await getFullS3Url(resetPage.logoImage);
  }

  let seoImage = null;
          if (resetPage.seoImage) {
            seoImage = await getFullS3Url(resetPage.seoImage);
          }


  const formattedData = {
    meta: {
      metatitle: resetPage.metaTitle,
      metadescription: resetPage.metaDescription,
      metakeyword: resetPage.metaKeyword,
      customCode: resetPage.customCode,
      seoImage: seoImage
    },
    logoImage,
    web: {
      title: resetPage.web.title[language],
      description: resetPage.web.description[language],
    },
    app: {
      title: resetPage.app.title[language],
      description: resetPage.app.description[language],
    },
  };

  res.status(200).json({
    success: true,
    message: "Reset Page Data is Fetched Successfully",
    data: formattedData,
  });
});


//export the controllers for Reset page
module.exports = {
    createOrUpdateResetPage,
    getResetPage,
    getResetPageForUser
}