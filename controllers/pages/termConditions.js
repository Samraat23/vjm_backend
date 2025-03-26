const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const TermConditions = require("../../models/pages/termConditions");
const ErrorHandler = require("../../utils/errorHandler");

const createOrUpdateTermConditions = catchAsyncErrors(
  async (req, res, next) => {
    let { web, app } = req.body;

    console.log("req.body", req.body)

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
          web,
          app,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Term Conditions Updated Successfully",
      data: termConditions,
    });
  }
);

const getTermConditions = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const termConditions = await TermConditions.findOne({});

  console.log("The value is:", termConditions);
  if (!termConditions) {
    return next(
      new ErrorHandler("NO termConditions is Found or Fetched", 404)
    );
  }


  res.status(200).json({
    success: true,
    message: "Data is Fetched Successfully",
    data: termConditions,
  });
});

const getTermConditionsForUser = catchAsyncErrors(async (req, res, next) => {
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

module.exports = {
  createOrUpdateTermConditions,
  getTermConditions,
  getTermConditionsForUser
}