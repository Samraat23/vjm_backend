const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const { specialCompetitionModel } = require("../../../../models/events/special/utils/competition")
const { AboutEventModel } = require("../../../../models/events/special/utils/About");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");


const { specialCompetitionModel } = require("../../../models/yourModelPath"); // adjust path accordingly
const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../../utils/errorHandler");

const createSpecialCompetition = catchAsyncErrors(async (req, res, next) => {
  let {
    name,
    sequence,
    active,
    title,
    desciption,
    mainSection,
    eventId,
  } = req.body;

  let competitionImageURL;

  // Handle file upload
  if (req.files) {
    const { competitionImage } = req.files;
    if (competitionImage) {
        competitionImageURL = competitionImage[0]?.key;
    }
  }

  // Parse languageSchema fields if they come as strings
  const tryParse = (val, fieldName) => {
    if (typeof val === "string") {
      try {
        return JSON.parse(val);
      } catch (err) {
        throw new ErrorHandler(`Invalid JSON in ${fieldName}`);
      }
    }
    return val;
  };

  title = tryParse(title, "title");
  desciption = tryParse(desciption, "desciption");

  if (mainSection) {
    mainSection.title = tryParse(mainSection.title, "mainSection.title");
    mainSection.competitonTitle = tryParse(mainSection.competitonTitle, "mainSection.competitonTitle");
    mainSection.competitonDesciption = tryParse(mainSection.competitonDesciption, "mainSection.competitonDesciption");
    mainSection.topic = tryParse(mainSection.topic, "mainSection.topic");
    mainSection.topicDesciption = tryParse(mainSection.topicDesciption, "mainSection.topicDesciption");
    mainSection.buttonText = tryParse(mainSection.buttonText, "mainSection.buttonText");
  }

  // Set uploaded image if available
  if (competitionImageURL) {
    mainSection.competitionImage = competitionImageURL;
  }

  const existingCompetition = await specialCompetitionModel.findOne({ name });
  if (existingCompetition) {
    return next(new ErrorHandler("Competition already exists with provided name"));
  }

  const newCompetition = await specialCompetitionModel.create({
    name,
    sequence,
    active,
    title,
    desciption,
    mainSection,
    eventId,
  });

  res.status(201).json({
    success: true,
    message: "Special Competition created successfully",
    data: newCompetition,
  });
});

module.exports = { createSpecialCompetition };
