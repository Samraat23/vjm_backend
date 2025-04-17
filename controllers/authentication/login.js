const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const LoginModel = require("../../models/authentication/login");
const { cleanS3Path } = require("../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");


//create and update the login page 
const createOrUpdateLoginPage = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword,customCode, web, app , seoImage, logoImage} = req.body;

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

    const loginPage = await LoginModel.findOneAndUpdate(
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
      message: "Login Page Data Updated Successfully",
      data: loginPage,
    });
  }
);

//get login page data
const getLoginPage = catchAsyncErrors(async (req, res, next) => {

  const loginPage = await LoginModel.findOne({});

  if (!loginPage) {
    return res.status(200).json({
      success: true,
      message: "No Login Page Data Found",
      data: {},
    });
  }

  if (loginPage.logoImage) {
    loginPage.logoImage = await getFullS3Url(loginPage.logoImage);
  }

  if (loginPage.seoImage) {
    loginPage.seoImage = await getFullS3Url(loginPage.seoImage);
    }

  res.status(200).json({
    success: true,
    message: "Login Page Fetched Successfully",
    data: loginPage || {},
  });
});

// For User End (frontend) login page
const getLoginPageForUser = catchAsyncErrors(async (req, res, next) => {
  const language = req.query.selectedLanguage || "en";
  const loginPage = await LoginModel.findOne({});

  if (!loginPage) {
    return next(
      new ErrorHandler("NO Login Page Data is Found or Fetched", 404)
    );
  }


  let logoImage = null;
  if (loginPage.logoImage) {
    logoImage = await getFullS3Url(loginPage.logoImage);
  }

  let seoImage = null;
    if (loginPage.seoImage) {
      seoImage = await getFullS3Url(loginPage.seoImage);
    }


  const formattedData = {
    meta: {
      metatitle: loginPage.metaTitle,
      metadescription: loginPage.metaDescription,
      metakeyword: loginPage.metaKeyword,
      customCode: loginPage.customCode,
      seoImage: seoImage
    },
    logoImage,
    web: {
      title: loginPage.web.title[language],
      description: loginPage.web.description[language],
    },
    app: {
      title: loginPage.app.title[language],
      description: loginPage.app.description[language],
    },
  };

  res.status(200).json({
    success: true,
    message: "Login Page Data is Fetched Successfully",
    data: formattedData,
  });
});


//export the controllers for login page
module.exports = {
  createOrUpdateLoginPage,
  getLoginPage,
  getLoginPageForUser
}