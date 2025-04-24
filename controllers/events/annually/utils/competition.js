const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const { AnnuallyEvent } = require("@models/events/annually/list");
const {
  AnnuallyCompetitionModel,
} = require("@models/events/annually/utils/competition");

const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

// Create Annually Competiton
const createAnnuallyCompetition = catchAsyncErrors(async (req, res, next) => {
  let { name, sequence, content, links, buttonStatus, eventId } = req.body;

  let competitionImageURL;
  let iconImageURl;

  if (req.files) {
    const { iconImage } = req.files;
    if (iconImage) {
      iconImageURl = iconImage[0]?.key;
    }
  }
  if (req.files) {
    const { competitionImage } = req.files;
    if (competitionImage) {
      competitionImageURL = competitionImage[0]?.key;
    }
  }

  const existingAnnuallyCompetition = await AnnuallyCompetitionModel.findOne({
    name: name,
  });
  if (existingAnnuallyCompetition) {
    return next(
      new ErrorHandler("Competion is Already Exists with Provided Name")
    );
  }

  const eventCompetition = await AnnuallyCompetitionModel.create({
    name,
    sequence,
    content: content && JSON.parse(content),
    links,
    iconImage: iconImageURl,
    competitionImage: competitionImageURL,
    buttonStatus,
    eventId,
  });

  res.status(201).json({
    success: true,
    message: "Annually Competition created successfully",
    data: eventCompetition,
  });
});

// Get All Competition
const getAnnuallyCompetitionList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const eventId = req.params.eventId;

  const skip = (page - 1) * limit;

  let query = {
    eventId: eventId,
  };
  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let competitionList;
  if (req.query.exportData === "true") {
    competitionList = await AnnuallyCompetitionModel.find(query).sort({
      createdAt: -1,
    });
  } else {
    competitionList = await AnnuallyCompetitionModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }

  const totalCount = await AnnuallyCompetitionModel.countDocuments(query);

  if (!competitionList) {
    return next(
      new ErrorHandler("No Annually Competitions Found or Fetched", 400)
    );
  }

  res.status(200).json({
    success: true,
    message: "All Annually Competitions Fetched Successfully",
    competitionList,
    currentPage: page,
    limit,
    skip,
    totalPage: Math.ceil(totalCount / limit),
    totalCompetitions: totalCount,
  });
});

// Get Single Competion
const getSingleAnnuallyCompetition = catchAsyncErrors(
  async (req, res, next) => {
    const competitionId = req.params.competitionId;

    let existingCompetition = await AnnuallyCompetitionModel.findById(
      competitionId
    ).lean();

    if (!existingCompetition) {
      return next(
        new ErrorHandler(
          "Annually Competition doesn't exist or was not found",
          404
        )
      );
    }

    // Handle S3 URLs for icon and competitionImage
    if (existingCompetition?.iconImage) {
      existingCompetition.iconImage = await getFullS3Url(
        existingCompetition.iconImage
      );
    }

    if (existingCompetition?.competitionImage) {
      existingCompetition.competitionImage = await getFullS3Url(
        existingCompetition.competitionImage
      );
    }

    res.status(200).json({
      success: true,
      message: "Annually Competition fetched successfully",
      competitionData: existingCompetition,
    });
  }
);

// Updated Annually
const updateAnnuallyCompetition = catchAsyncErrors(async (req, res, next) => {
  const competitionId = req.params.competitionId;

  let { name, sequence, content, links, active, buttonStatus, eventId } =
    req.body;

  const existingCompetition = await AnnuallyCompetitionModel.findById(
    competitionId
  );
  if (!existingCompetition) {
    return next(
      new ErrorHandler("Existing Annually Competition not found", 400)
    );
  }

  // Update base fields
  if (name) existingCompetition.name = name;
  if (sequence !== undefined) existingCompetition.sequence = sequence;
  if (eventId) existingCompetition.eventId = eventId;
  if (content) existingCompetition.content = JSON.parse(content);
  if (links) existingCompetition.links = links;
  if (buttonStatus) existingCompetition.buttonStatus = buttonStatus;
  if (active !== null && active !== undefined)
    existingCompetition.active = active;

  if (req.files) {
    const { iconImage, competitionImage } = req.files;
    if (iconImage) {
      existingCompetition.iconImage = iconImage[0]?.key;
    }
    if (competitionImage) {
      existingCompetition.competitionImage = competitionImage[0]?.key;
    }
  }

  await existingCompetition.save();

  res.status(200).json({
    success: true,
    message: "Annually Competition updated successfully",
    updatedCompetition: existingCompetition,
  });
});

// User Annually
const getForUserAnnuallyCompetition = catchAsyncErrors(
  async (req, res, next) => {
    const slug = req.params.slug;
    const selectedLanguage = req.query.selectedLanguage || "en";
    console.log("slug", slug);

    const existingAnnuallyEvent = await AnnuallyEvent.findOne({ slug: slug });

    if (!existingAnnuallyEvent) {
      return next(
        new ErrorHandler("No Annually Event is Found with the Provided slug"),
        404
      );
    }

    const query = {
      eventId: existingAnnuallyEvent._id,
      active: true,
    };

    let existingCompetition = await AnnuallyCompetitionModel.find(query).lean();

    if (!existingCompetition) {
      return next(
        new ErrorHandler(
          "Annually Competition doesn't exist or was not found",
          404
        )
      );
    }

    const formattedCompetition = await Promise.all(
      existingCompetition?.map(async (competition) => {
        const formattedData = {
          ...competition,
          competitionImage: competition?.competitionImage
            ? await getFullS3Url(competition?.competitionImage)
            : undefined,
          iconImage: competition?.iconImage
            ? await getFullS3Url(competition?.iconImage)
            : undefined,
          title: competition?.content?.title?.[selectedLanguage] || "",
          competitonTitle:
            competition?.content?.competitonTitle?.[selectedLanguage] || "",
          competitonDesciption:
            competition?.content?.competitonDesciption?.[selectedLanguage] ||
            "",
          topic: competition?.content?.topic?.[selectedLanguage] || "",
          topicDesciption:
            competition?.content?.topicDesciption?.[selectedLanguage] || "",
          buttonText: competition?.buttonStatus
            ? competition?.content?.buttonText?.[selectedLanguage] || ""
            : null,
        };
        delete formattedData.content;
        return formattedData;
      })
    );

    console.log(
      "formattedCompetitionformattedCompetition",
      formattedCompetition
    );

    res.status(200).json({
      success: true,
      message: "Annually Competition fetched successfully",
      data: formattedCompetition,
    });
  }
);

module.exports = {
  createAnnuallyCompetition,
  getAnnuallyCompetitionList,
  getSingleAnnuallyCompetition,
  updateAnnuallyCompetition,
  getForUserAnnuallyCompetition,
};
