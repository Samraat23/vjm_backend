const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const PrivacyPolicys = require("../../models/pages/privacyPolicy");
const ErrorHandler = require("../../utils/errorHandler");

const createOrUpdatePrivacyPolicys = catchAsyncErrors(
    async (req, res, next) => {
        let { web, app } = req.body;

        console.log("req.body", req.body)

        if (web) {
            web = JSON.parse(web);
        }
        if (app) {
            app = JSON.parse(app);
        }
  
      const privacyPolicys = await PrivacyPolicys.findOneAndUpdate(
        {},
        {
          $set: {
            web,
            app,
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

      console.log("privacyPolicys",privacyPolicys )
  
      res.status(200).json({
        success: true,
        message: "Privacy Policys Updated Successfully",
        data: privacyPolicys,
      });
    }
);

const getPrivacyPolicys = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;

    const privacyPolicys = await PrivacyPolicys.findOne({});
    if (!privacyPolicys) {
      return next(
        new ErrorHandler("NO privacyPolicys is Found or Fetched", 404)
      );
    }
  
  
    res.status(200).json({
      success: true,
      message: "privacy Policys Data is Fetched Successfully",
      data: privacyPolicys,
    });
});

const getPrivacyPolicysForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en"; 
  const type = req.query.type || "web"
  const privacyPolicys = await PrivacyPolicys.findOne({});
  if (!privacyPolicys) {
    return next(
      new ErrorHandler("NO privacyPolicys is Found or Fetched", 404)
    );
  }



  // Return simplified data structure with both desk and mob in web
  const formattedData = {
      title: privacyPolicys.web.title[language],
      description: privacyPolicys.web.description[language],
  };

  res.status(200).json({
    success: true,
    message: "Data is Fetched Successfully",
    data: formattedData, // Simplified structure returned
  });
});

module.exports={
  createOrUpdatePrivacyPolicys,
  getPrivacyPolicys,
  getPrivacyPolicysForUser
}