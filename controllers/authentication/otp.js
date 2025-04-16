const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const OTPModel = require("../../models/authentication/otpConfigModel");
const { cleanS3Path } = require("../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");

//create and update the OTP page 
const createOrUpdateOTPPage = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword,customCode, web, app ,seoImage, logoImage} = req.body;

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

    const otpPage = await OTPModel.findOneAndUpdate(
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
      message: "OTP Page Data Updated Successfully",
      data: otpPage,
    });
  }
);


//get OTP page data
const getOTPPage = catchAsyncErrors(async (req, res, next) => {

  const otpPage = await OTPModel.findOne({});

  if (!otpPage) {
    return res.status(200).json({
      success: true,
      message: "No OTP Page Data Found",
      data: {},
    });
  }

  if (otpPage.logoImage) {
    otpPage.logoImage = await getFullS3Url(otpPage.logoImage);
  }

  if (otpPage.seoImage) {
    otpPage.seoImage = await getFullS3Url(otpPage.seoImage);
      }

  res.status(200).json({
    success: true,
    message: "OTP Page Fetched Successfully",
    data: otpPage || {},
  });
});


// For User End (frontend) OTP page
const getOTPPageForUser = catchAsyncErrors(async (req, res, next) => {
  const language = req.query.selectedLanguage || "en";
  const otpPage = await OTPModel.findOne({});

  if (!otpPage) {
    return next(
      new ErrorHandler("NO OTP Page Data is Found or Fetched", 404)
    );
  }


  let logoImage = null;
  if (otpPage.logoImage) {
    logoImage = await getFullS3Url(otpPage.logoImage);
  }

  let seoImage = null;
      if (otpPage.seoImage) {
        seoImage = await getFullS3Url(otpPage.seoImage);
      }


  const formattedData = {
    meta: {
      metatitle: otpPage.metaTitle,
      metadescription: otpPage.metaDescription,
      metakeyword: otpPage.metaKeyword,
      customCode: otpPage.customCode,
      seoImage: seoImage
    },
    logoImage,
    web: {
      title: otpPage.web.title[language],
      description: otpPage.web.description[language],
    },
    app: {
      title: otpPage.app.title[language],
      description: otpPage.app.description[language],
    },
  };

  res.status(200).json({
    success: true,
    message: "OTP Page Data is Fetched Successfully",
    data: formattedData,
  });
});


//export the controllers for OTP page
module.exports = {
    createOrUpdateOTPPage,
    getOTPPage,
    getOTPPageForUser
}