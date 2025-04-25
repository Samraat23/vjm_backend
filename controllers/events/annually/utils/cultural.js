const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const { AnnuallyEvent } = require("@models/events/annually/list");
const {
  AnnuallyCulturalModel,
} = require("@models/events/annually/utils/cultural");

const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

// Create Annually
const createAnnuallyCultural = catchAsyncErrors(async (req, res, next) => {
  console.log("req.body", req.body);
  let { name, sequence, content, eventId } = req.body;

  let culturalImageURL;

  if (req.files) {
    const { culturalImage } = req.files;
    if (culturalImage) {
      culturalImageURL = culturalImage[0]?.key;
    }
  }
  if (req.files) {
    const { culturalImage } = req.files;
    if (culturalImage) {
      culturalImageURL = culturalImage[0]?.key;
    }
  }

  const existingAnnuallyCultural = await AnnuallyCulturalModel.findOne({
    name: name,
  });
  if (existingAnnuallyCultural) {
    return next(
      new ErrorHandler("Cultural is Already Exists with Provided Name")
    );
  }

  const eventCultural = await AnnuallyCulturalModel.create({
    name,
    sequence,
    content: content && JSON.parse(content),
    culturalImage: culturalImageURL,
    eventId,
  });

  res.status(201).json({
    success: true,
    message: "Annually Cultural Created Successfully",
    data: eventCultural,
  });
});

// Get All
const getAnnuallyCulturalList = catchAsyncErrors(async (req, res, next) => {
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

  let culturalList;
  if (req.query.exportData === "true") {
    culturalList = await AnnuallyCulturalModel.find(query).sort({
      createdAt: -1,
    });
  } else {
    culturalList = await AnnuallyCulturalModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }

  const totalCount = await AnnuallyCulturalModel.countDocuments(query);

  if (!culturalList) {
    return next(new ErrorHandler("No Annually Culturals Found or Fetched", 400));
  }

  res.status(200).json({
    success: true,
    message: "All Annually Culturals Fetched Successfully",
    culturalList,
    currentPage: page,
    limit,
    skip,
    totalPage: Math.ceil(totalCount / limit),
    totalCulturals: totalCount,
  });
});

// Get Single
const getSingleAnnuallyCultural = catchAsyncErrors(async (req, res, next) => {
  const culturalId = req.params.culturalId;

  let existingCultural = await AnnuallyCulturalModel.findById(
    culturalId
  ).lean();

  if (!existingCultural) {
    return next(
      new ErrorHandler("Annually Cultural doesn't exist or was not found", 404)
    );
  }

  // Handle S3 URLs for icon and culturalImage
  if (existingCultural?.culturalImage) {
    existingCultural.culturalImage = await getFullS3Url(
      existingCultural.culturalImage
    );
  }

  res.status(200).json({
    success: true,
    message: "Annually Cultural fetched successfully",
    culturalData: existingCultural,
  });
});

// Updated Annually
const updateAnnuallyCultural = catchAsyncErrors(async (req, res, next) => {
  const culturalId = req.params.culturalId;

  let { name, sequence, content, active, eventId } = req.body;

  const existingCultural = await AnnuallyCulturalModel.findById(culturalId);
  if (!existingCultural) {
    return next(new ErrorHandler("Existing Annually Cultural not found", 400));
  }

  // Update base fields
  if (name) existingCultural.name = name;
  if (sequence !== undefined) existingCultural.sequence = sequence;
  if (eventId) existingCultural.eventId = eventId;
  if (content) existingCultural.content = JSON.parse(content);
  if (active !== null && active !== undefined) existingCultural.active = active;

  if (req.files) {
    const { culturalImage } = req.files;
    if (culturalImage) {
      existingCultural.culturalImage = culturalImage[0]?.key;
    }
  }

  await existingCultural.save();

  res.status(200).json({
    success: true,
    message: "Annually Cultural updated successfully",
    updatedCultural: existingCultural,
  });
});

// User Annually
const getForUserAnnuallyCultural = catchAsyncErrors(async (req, res, next) => {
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

  let existingCultural = await AnnuallyCulturalModel.find(query).lean();

  if (!existingCultural) {
    return next(
      new ErrorHandler("Annually Cultural doesn't exist or was not found", 404)
    );
  }

  const formattedCultural = await Promise.all(
    existingCultural?.map(async (cultural) => {
      const formattedData = {
        ...cultural,
        culturalImage: cultural?.culturalImage
          ? await getFullS3Url(cultural?.culturalImage)
          : undefined,
        title: cultural?.content?.title?.[selectedLanguage] || "",
        shortDescription:
          cultural?.content?.shortDescription?.[selectedLanguage] || "",
        fullDescription:
          cultural?.content?.fullDescription?.[selectedLanguage] || "",
      };
      delete formattedData.content;
      return formattedData;
    })
  );

  console.log("formattedCultural", formattedCultural);

  res.status(200).json({
    success: true,
    message: "Annually Cultural fetched successfully",
    data: formattedCultural,
  });
});

module.exports = {
  createAnnuallyCultural,
  getAnnuallyCulturalList,
  getSingleAnnuallyCultural,
  updateAnnuallyCultural,
  getForUserAnnuallyCultural,
};
