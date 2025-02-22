const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const TermConditions = require("../../models/pages/termConditions");
const ErrorHandler = require("../../utils/errorHandler");

exports.createOrUpdateTermConditions = catchAsyncErrors(
    async (req, res, next) => {
        let { web, app } = req.body;
        console.log("Starte1", req.body)

      
      if (web) {
        web = JSON.parse(web);
      }
      if (app) {
        app = JSON.parse(app);
      }
  
      const termConditions = await TermConditions.findOneAndUpdate(
        {},
        {
          $set: {
            web: {
              title: web?.title,
              description: web?.description,
            },
            app: {
              title: web?.title,
              description: web?.description,
            },
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
  
      res.status(200).json({
        success: true,
        message: "TermConditions Updated Successfully",
        data: termConditions,
      });
    }
);

exports.getTermConditions = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;

    const termConditions = await TermConditions.findOne({});
    if (!termConditions) {
      return next(
        new ErrorHandler("NO termConditions is Found or Fetched", 404)
      );
    }
  
  
    res.status(200).json({
      success: true,
      message: "termConditions Data is Fetched Successfully",
      data: termConditions,
    });
});

exports.getTermConditionsForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en"; 
  const termConditions = await TermConditions.findOne({});
  if (!termConditions) {
    return next(
      new ErrorHandler("NO termConditions is Found or Fetched", 404)
    );
  }



  // Return simplified data structure with both desk and mob in web
  const formattedData = {
      title: termConditions.web.title[language],
      description: termConditions.web.description[language],
  };

  res.status(200).json({
    success: true,
    message: "Data is Fetched Successfully",
    data: formattedData, // Simplified structure returned
  });
});