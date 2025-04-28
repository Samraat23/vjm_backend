const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const { CustomEventModel } = require("@models/events/custom/list");
const {
  CulturalCustomEventModel,
} = require("@models/events/custom/utils/cultural");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

// Create Custom Event
const createCustomEventCultural = catchAsyncErrors(async (req, res, next) => {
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

  const existingCustomEventCultural = await CulturalCustomEventModel.findOne({
    name: name,
  });
  if (existingCustomEventCultural) {
    return next(
      new ErrorHandler("Cultural is Already Exists with Provided Name")
    );
  }

  const eventCultural = await CulturalCustomEventModel.create({
    name,
    sequence,
    content: content && JSON.parse(content),
    culturalImage: culturalImageURL,
    eventId,
  });

  res.status(201).json({
    success: true,
    message: "Custom Event Cultural Created Successfully",
    data: eventCultural,
  });
});

// Get All
const getCustomEventCulturalList = catchAsyncErrors(async (req, res, next) => {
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
    culturalList = await CulturalCustomEventModel.find(query).sort({
      createdAt: -1,
    });
  } else {
    culturalList = await CulturalCustomEventModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }

  const totalCount = await CulturalCustomEventModel.countDocuments(query);

  if (!culturalList) {
    return next(
      new ErrorHandler("No Custom Event Culturals Found or Fetched", 400)
    );
  }

  res.status(200).json({
    success: true,
    message: "All Custom Event Culturals Fetched Successfully",
    culturalList,
    currentPage: page,
    limit,
    skip,
    totalPage: Math.ceil(totalCount / limit),
    totalCulturals: totalCount,
  });
});

// Get Single
const getSingleCustomEventCultural = catchAsyncErrors(
  async (req, res, next) => {
    const culturalId = req.params.culturalId;

    let existingCultural = await CulturalCustomEventModel.findById(
      culturalId
    ).lean();

    if (!existingCultural) {
      return next(
        new ErrorHandler(
          "Custom Event Cultural doesn't exist or was not found",
          404
        )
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
      message: "Custom Event Cultural fetched successfully",
      culturalData: existingCultural,
    });
  }
);

// Updated Custom Event
const updateCustomEventCultural = catchAsyncErrors(async (req, res, next) => {
  const culturalId = req.params.culturalId;

  let { name, sequence, content, active, eventId } = req.body;

  const existingCultural = await CulturalCustomEventModel.findById(culturalId);
  if (!existingCultural) {
    return next(
      new ErrorHandler("Existing Custom Event Cultural not found", 400)
    );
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
    message: "Custom Event Cultural updated successfully",
    updatedCultural: existingCultural,
  });
});

// User Custom Event
const getForUserCustomEventCultural = catchAsyncErrors(
  async (req, res, next) => {
    const slug = req.params.slug;
    const selectedLanguage = req.query.selectedLanguage || "en";
    console.log("slug", slug);

    const existingCustomEvent = await CustomEventModel.findOne({ slug: slug });

    if (!existingCustomEvent) {
      return next(
        new ErrorHandler(
          "No Custom Event Event is Found with the Provided slug"
        ),
        404
      );
    }

    const query = {
      eventId: existingCustomEvent._id,
      active: true,
    };

    let existingCultural = await CulturalCustomEventModel.find(query).lean();

    if (!existingCultural) {
      return next(
        new ErrorHandler(
          "Custom Event Cultural doesn't exist or was not found",
          404
        )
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
      message: "Custom Event Cultural fetched successfully",
      data: formattedCultural,
    });
  }
);

module.exports = {
  createCustomEventCultural,
  getCustomEventCulturalList,
  getSingleCustomEventCultural,
  updateCustomEventCultural,
  getForUserCustomEventCultural,
};
