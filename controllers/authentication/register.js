const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const RegisterModel = require("../../models/authentication/register");
const { cleanS3Path } = require("../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");


//create and update the Register page 
const createOrUpdateRegisterPage = catchAsyncErrors(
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

    const registerPage = await RegisterModel.findOneAndUpdate(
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
      message: "Register Page Data Updated Successfully",
      data: registerPage,
    });
  }
);

//get Register page data
const getRegisterPage = catchAsyncErrors(async (req, res, next) => {

  const registerPage = await RegisterModel.findOne({});

  if (!registerPage) {
    return res.status(200).json({
      success: true,
      message: "No Register Page Data Found",
      data: {},
    });
  }

  if (registerPage.logoImage) {
    registerPage.logoImage = await getFullS3Url(registerPage.logoImage);
  }

  if (registerPage.seoImage) {
    registerPage.seoImage = await getFullS3Url(registerPage.seoImage);
        }

  res.status(200).json({
    success: true,
    message: "Register Page Fetched Successfully",
    data: registerPage || {},
  });
});

// For User End (frontend) Register page
const getRegisterPageForUser = catchAsyncErrors(async (req, res, next) => {
  const language = req.query.selectedLanguage || "en";
  const registerPage = await RegisterModel.findOne({});

  if (!registerPage) {
    return next(
      new ErrorHandler("NO Register Page Data is Found or Fetched", 404)
    );
  }


  let logoImage = null;
  if (registerPage.logoImage) {
    logoImage = await getFullS3Url(registerPage.logoImage);
  }

  let seoImage = null;
        if (registerPage.seoImage) {
          seoImage = await getFullS3Url(registerPage.seoImage);
        }


  const formattedData = {
    meta: {
      metatitle: registerPage.metaTitle,
      metadescription: registerPage.metaDescription,
      metakeyword: registerPage.metaKeyword,
      customCode: registerPage.customCode,
      seoImage: seoImage
    },
    logoImage,
    web: {
      title: registerPage.web.title[language],
      description: registerPage.web.description[language],
    },
    app: {
      title: registerPage.app.title[language],
      description: registerPage.app.description[language],
    },
  };

  res.status(200).json({
    success: true,
    message: "Register Page Data is Fetched Successfully",
    data: formattedData,
  });
});


//export the controllers for Register page
module.exports = {
  createOrUpdateRegisterPage,
  getRegisterPage,
  getRegisterPageForUser
}