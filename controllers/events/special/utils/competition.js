const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const {
  specialCompetitionModel,
} = require("../../../../models/events/special/utils/competition");
const {
  AboutEventModel,
} = require("../../../../models/events/special/utils/About");
const ErrorHandler = require("../../../../utils/errorHandler");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");

const createSpecialCompetition = catchAsyncErrors(async (req, res, next) => {
  let { name, sequence, active, title, desciption, mainSection, eventId } =
    req.body;

  let competitionImageURL;
  let iconImageURl;

  if (req.files) {
    const { iconImage } = req.files;
    if (iconImage) {
      iconImageURl = iconImage[0]?.key;
    }
  }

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
    mainSection.competitonTitle = tryParse(
      mainSection.competitonTitle,
      "mainSection.competitonTitle"
    );
    mainSection.competitonDesciption = tryParse(
      mainSection.competitonDesciption,
      "mainSection.competitonDesciption"
    );
    mainSection.topic = tryParse(mainSection.topic, "mainSection.topic");
    mainSection.topicDesciption = tryParse(
      mainSection.topicDesciption,
      "mainSection.topicDesciption"
    );
    mainSection.buttonText = tryParse(
      mainSection.buttonText,
      "mainSection.buttonText"
    );
  }

  // Set uploaded image if available
  if (competitionImageURL) {
    mainSection.competitionImage = competitionImageURL;
  }

  if (iconImageURl) {
    mainSection.iconImage = iconImageURl;
  }

  const existingCompetition = await specialCompetitionModel.findOne({ name });
  if (existingCompetition) {
    return next(
      new ErrorHandler("Competition already exists with provided name")
    );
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

const getSpecialCompetitionList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

  const skip = (page - 1) * limit;

  let query = {};
  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let competitionList;
  if (req.query.exportData === "true") {
    competitionList = await specialCompetitionModel.find(query).sort({
      createdAt: -1,
    });
  } else {
    competitionList = await specialCompetitionModel
      .find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }

  console.log("list", competitionList);

  const totalCount = await specialCompetitionModel.countDocuments(query);

  if (!competitionList) {
    return next(
      new ErrorHandler("No Special Competitions Found or Fetched", 400)
    );
  }

  for (let competition of competitionList) {
    if (competition?.mainSection?.iconImage) {
      competition.mainSection.iconImage = await getFullS3Url(
        competition.mainSection.iconImage
      );
    }
    if (competition?.mainSection?.competitionImage) {
      competition.mainSection.competitionImage = await getFullS3Url(
        competition.mainSection.competitionImage
      );
    }
  }

  res.status(200).json({
    success: true,
    message: "All Special Competitions Fetched Successfully",
    competitionList,
    currentPage: page,
    limit,
    skip,
    totalPage: Math.ceil(totalCount / limit),
    totalCompetitions: totalCount,
  });
});

const getSingleSpecialCompetition = catchAsyncErrors(async (req, res, next) => {
  const competitionId = req.params.competitionId;

  let existingCompetition = await specialCompetitionModel
    .findById(competitionId)
    .lean();

  if (!existingCompetition) {
    return next(
      new ErrorHandler(
        "Special Competition doesn't exist or was not found",
        404
      )
    );
  }

  // Handle S3 URLs for icon and competitionImage
  if (existingCompetition?.mainSection?.iconImage) {
    existingCompetition.mainSection.iconImage = await getFullS3Url(
      existingCompetition.mainSection.iconImage
    );
  }

  if (existingCompetition?.mainSection?.competitionImage) {
    existingCompetition.mainSection.competitionImage = await getFullS3Url(
      existingCompetition.mainSection.competitionImage
    );
  }

  res.status(200).json({
    success: true,
    message: "Special Competition fetched successfully",
    competitionData: existingCompetition,
  });
});

const updateSpecialCompetition = catchAsyncErrors(async (req, res, next) => {
  const competitionId = req.params.competitionId;

  let { name, sequence, eventId, active, title, desciption, mainSection } =
    req.body;

  const existingCompetition = await specialCompetitionModel.findById(
    competitionId
  );
  if (!existingCompetition) {
    return next(
      new ErrorHandler("Existing Special Competition not found", 400)
    );
  }

  // Handle file upload for icon and competitionImage
  let iconImageURL = existingCompetition.mainSection?.iconImage;
  let competitionImageURL = existingCompetition.mainSection?.competitionImage;

  if (req.files) {
    if (req.files.icon && req.files.icon[0]) {
      iconImageURL = req.files.icon[0]?.key;
    }
    if (req.files.competitionImage && req.files.competitionImage[0]) {
      competitionImageURL = req.files.competitionImage[0]?.key;
    }
  }

  // Update base fields
  if (name) existingCompetition.name = name;
  if (sequence !== undefined) existingCompetition.sequence = sequence;
  if (eventId) existingCompetition.eventId = eventId;
  if (active !== undefined) existingCompetition.active = active;

  // Parse and update multilingual fields
  if (title) {
    existingCompetition.title =
      typeof title === "string" ? JSON.parse(title) : title;
  }

  if (desciption) {
    existingCompetition.desciption =
      typeof desciption === "string" ? JSON.parse(desciption) : desciption;
  }

  // Handle mainSection updates
  if (mainSection) {
    const parsedSection =
      typeof mainSection === "string" ? JSON.parse(mainSection) : mainSection;

    existingCompetition.mainSection = {
      ...existingCompetition.mainSection,
      ...parsedSection,
    };

    // Reassign updated images if uploaded
    if (iconImageURL) existingCompetition.mainSection.icon = iconImageURL;
    if (competitionImageURL)
      existingCompetition.mainSection.competitionImage = competitionImageURL;
  }

  await existingCompetition.save();

  res.status(200).json({
    success: true,
    message: "Special Competition updated successfully",
    updatedCompetition: existingCompetition,
  });
});

module.exports = {
  createSpecialCompetition,
  getSpecialCompetitionList,
  getSingleSpecialCompetition,
  updateSpecialCompetition
};
