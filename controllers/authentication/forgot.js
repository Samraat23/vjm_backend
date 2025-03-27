const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const ForgotModel = require("../../models/authentication/forgot");
const { cleanS3Path } = require("../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");



//create and update the Forgot page 
const createOrUpdateForgotPage = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app , logoImage} = req.body;
    console.log("req body data", req.body);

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

    const forgotPage = await ForgotModel.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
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
      message: "Forgot Page Data Updated Successfully",
      data: forgotPage,
    });
  }
);


//get Forgot page data
const getForgotPage = catchAsyncErrors(async (req, res, next) => {

  const forgotPage = await ForgotModel.findOne({});

  if (!forgotPage) {
    return res.status(200).json({
      success: true,
      message: "No Forgot Page Data Found",
      data: {},
    });
  }

  if (forgotPage.logoImage) {
    forgotPage.logoImage = await getFullS3Url(forgotPage.logoImage);
  }

  res.status(200).json({
    success: true,
    message: "Forgot Page Fetched Successfully",
    data: forgotPage || {},
  });
});


// For User End (frontend) Forgot page
const getForgotPageForUser = catchAsyncErrors(async (req, res, next) => {
  const language = req.query.selectedLanguage || "en";
  const forgotPage = await ForgotModel.findOne({});

  if (!forgotPage) {
    return next(
      new ErrorHandler("NO Forgot Page Data is Found or Fetched", 404)
    );
  }


  let logoImage = null;
  if (forgotPage.logoImage) {
    logoImage = await getFullS3Url(forgotPage.logoImage);
  }


  const formattedData = {
    meta: {
      metatitle: forgotPage.metaTitle,
      metadescription: forgotPage.metaDescription,
      metakeyword: forgotPage.metaKeyword,
    },
    logoImage,
    web: {
      title: forgotPage.web.title[language],
      description: forgotPage.web.description[language],
    },
    app: {
      title: forgotPage.app.title[language],
      description: forgotPage.app.description[language],
    },
  };

  res.status(200).json({
    success: true,
    message: "Forgot Page Data is Fetched Successfully",
    data: formattedData,
  });
});


//export the controllers for Forgot page
module.exports = {
    createOrUpdateForgotPage,
    getForgotPage,
    getForgotPageForUser
}