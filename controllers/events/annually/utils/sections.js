const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const {
  EventSectionModel,
} = require("../../../../models/events/annually/utils/sections");
const { cleanS3Path } = require("../../../../utils/configUtils/cleanPathURL");

// Create a new event section
const createAnnualEventSection = catchAsyncErrors(async (req, res) => {
  let {
    eventId,
    name,
    sequence,
    designState,
    design1,
    design2,
    design3,
    design11,
  } = req.body;

  // Parse stringified sections
  const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

  designState = parseJSON(designState);
  design1 = parseJSON(design1);
  design2 = parseJSON(design2);
  design3 = parseJSON(design3);
  design11 = parseJSON(design11);

  // Utility to normalize and clean
  const normalizeOverviewList = (design) => {
    if (
      design?.overviewListSection &&
      typeof design.overviewListSection === "object"
    ) {
      design.overviewListSection = Object.values(design.overviewListSection);
    }
  };

  const normalizeExtraDetails = (design) => {
    if (
      design?.extraDetailListSection?.extraDetails &&
      typeof design.extraDetailListSection.extraDetails === "object"
    ) {
      design.extraDetailListSection.extraDetails = Object.values(
        design.extraDetailListSection.extraDetails
      );
    }
  };

  const normalizeMultiVideoSection = (design) => {
    if (
      design?.multiVideoSection &&
      typeof design.multiVideoSection === "object" &&
      !Array.isArray(design.multiVideoSection)
    ) {
      design.multiVideoSection = Object.values(design.multiVideoSection);
    }
  };

  const processImageFieldForClean = (obj, field) => {
    if (obj?.[field]) {
      obj[field] = cleanS3Path(obj[field]);
    }
  };

  const cleanDesignImages = () => {
    if (designState?.design1 && design1) {
      processImageFieldForClean(design1.featuredImageSection, "featuredImage");
      processImageFieldForClean(design1.featuredImageSection, "leftImage");
      processImageFieldForClean(design1.featuredImageSection, "rightImage");
    }
    if (designState?.design2 && design2) {
      processImageFieldForClean(
        design2.backgroundSection.backgroundImage,
        "backgroundImage"
      );
    }

    if (designState?.design2 && design2) {
      processImageFieldForClean(design2.headerSection, "bottomImage");
      processImageFieldForClean(design2.featuredImageSection, "featuredImage");
      processImageFieldForClean(design2.overviewSection, "buttonLogoImage");

      if (Array.isArray(design2.extraDetailListSection?.extraDetails)) {
        design2.extraDetailListSection.extraDetails.forEach((item) =>
          processImageFieldForClean(item, "logoImage")
        );
      }
    }

    if (designState?.design3 && design3) {
      processImageFieldForClean(design3.headerSection, "bottomImage");
      processImageFieldForClean(design3.overviewSection, "buttonLogoImage");

      if (Array.isArray(design3.extraDetailListSection?.extraDetails)) {
        design3.extraDetailListSection.extraDetails.forEach((item) =>
          processImageFieldForClean(item, "logoImage")
        );
      }
    }

    // Design 11 Images
    if (designState?.design11 && design11) {
      processImageFieldForClean(design11.headerSection, "bottomImage");
      processImageFieldForClean(design11.headerSection, "leftImage");
      processImageFieldForClean(design11.headerSection, "rightImage");
    }
  };

  // Normalize & clean all sections
  normalizeOverviewList(design1);
  normalizeOverviewList(design2);
  normalizeOverviewList(design3);
  normalizeExtraDetails(design2);
  normalizeExtraDetails(design3);
  normalizeMultiVideoSection(design11); // For design11
  cleanDesignImages();

  // Create new Event Section document
  const newSection = new EventSectionModel({
    eventId,
    name,
    sequence,
    designState,
    design1,
    design2,
    design3,
    design11,
  });

  await newSection.save();

  res.status(201).json({
    success: true,
    message: "Event section created successfully",
    data: newSection,
  });
});

const getAnnualEventSection = catchAsyncErrors(async (req, res) => {
  const section = await EventSectionModel.findById(req.params.id);

  if (!section) {
    return res.status(404).json({
      success: false,
      message: "Section not found",
    });
  }

  const updatedData = section.toObject();

  const processImageField = async (obj, field) => {
    if (obj?.[field]) {
      obj[field] = await getFullS3Url(obj[field]);
    }
  };

  const designState = updatedData.designState || {};

  // Handle design11
  if (designState.design11 && updatedData.design11) {
    await processImageField(updatedData.design11.headerSection, "bottomImage");

    // Optional: If there's a logo image in overviewSection
    await processImageField(
      updatedData.design11.overviewSection,
      "buttonLogoImage"
    );

    // Optional: If extraDetailListSection has a logoImage field
    if (updatedData.design11.extraDetailListSection) {
      await processImageField(
        updatedData.design11.extraDetailListSection,
        "logoImage"
      );

      if (
        Array.isArray(updatedData.design11.extraDetailListSection.extraDetails)
      ) {
        for (let item of updatedData.design11.extraDetailListSection
          .extraDetails) {
          await processImageField(item, "logoImage");
        }
      }
    }
  }

  res.status(200).json({
    success: true,
    message: "Event section fetched successfully",
    data: updatedData,
  });
});

// Get an event section by ID
const getAnnuallyEventSectionList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const eventId = req.params.eventId;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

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

  let sectionList = await EventSectionModel.find(query)
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 });

  let totalCount = await EventSectionModel.find(query).countDocuments();

  if (!sectionList) {
    return next(new ErrorHandler("No FAQ Entries are Found or Fetched", 400));
  }

  res.status(200).json({
    success: true,
    message: "All FAQ Entries are Fetched Successfully",
    sectionList: sectionList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalSections: totalCount,
  });
});

// Update Annual Event Section
const updateAnnualEventSection = catchAsyncErrors(async (req, res) => {
  const sectionId = req.params.sectionId;
  let { designState, design1, design2, design3, design11 } = req.body;

  // Parse stringified sections
  const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

  designState = parseJSON(designState);
  design1 = parseJSON(design1);
  design2 = parseJSON(design2);
  design3 = parseJSON(design3);
  design11 = parseJSON(design11);

  // Utility to normalize and clean
  const normalizeOverviewList = (design) => {
    if (
      design?.overviewListSection &&
      typeof design.overviewListSection === "object"
    ) {
      design.overviewListSection = Object.values(design.overviewListSection);
    }
  };

  const normalizeExtraDetails = (design) => {
    if (
      design?.extraDetailListSection?.extraDetails &&
      typeof design.extraDetailListSection.extraDetails === "object"
    ) {
      design.extraDetailListSection.extraDetails = Object.values(
        design.extraDetailListSection.extraDetails
      );
    }
  };

  const normalizeMultiVideoSection = (design) => {
    if (
      design?.multiVideoSection &&
      typeof design.multiVideoSection === "object" &&
      !Array.isArray(design.multiVideoSection)
    ) {
      design.multiVideoSection = Object.values(design.multiVideoSection);
    }
  };

  const processImageFieldForClean = (obj, field) => {
    if (obj?.[field]) {
      obj[field] = cleanS3Path(obj[field]);
    }
  };

  const cleanDesignImages = () => {
    if (designState?.design1 && design1) {
      processImageFieldForClean(design1.headerSection, "bottomImage");
      processImageFieldForClean(design1.featuredImageSection, "featuredImage");
    }

    if (designState?.design2 && design2) {
      processImageFieldForClean(design2.headerSection, "bottomImage");
      processImageFieldForClean(design2.featuredImageSection, "featuredImage");
      processImageFieldForClean(design2.overviewSection, "buttonLogoImage");

      if (Array.isArray(design2.extraDetailListSection?.extraDetails)) {
        design2.extraDetailListSection.extraDetails.forEach((item) =>
          processImageFieldForClean(item, "logoImage")
        );
      }
    }

    if (designState?.design3 && design3) {
      processImageFieldForClean(design3.headerSection, "bottomImage");
      processImageFieldForClean(design3.overviewSection, "buttonLogoImage");

      if (Array.isArray(design3.extraDetailListSection?.extraDetails)) {
        design3.extraDetailListSection.extraDetails.forEach((item) =>
          processImageFieldForClean(item, "logoImage")
        );
      }
    }

    if (designState?.design11 && design11) {
      processImageFieldForClean(design11.headerSection, "bottomImage");

      // Optional: clean images for video thumbnails if they exist
      if (Array.isArray(design11.multiVideoSection)) {
        design11.multiVideoSection.forEach((item) =>
          processImageFieldForClean(item, "thumbnail")
        );
      }
    }
  };

  // Normalize and clean
  normalizeOverviewList(design1);
  normalizeOverviewList(design2);
  normalizeOverviewList(design3);
  normalizeExtraDetails(design2);
  normalizeExtraDetails(design3);
  normalizeMultiVideoSection(design11);
  cleanDesignImages();

  // Construct update payload
  const updatePayload = {
    ...(designState && { designState }),
    ...(design1 && { design1 }),
    ...(design2 && { design2 }),
    ...(design3 && { design3 }),
    ...(design11 && { design11 }),
  };

  const updatedSection = await EventSectionModel.findByIdAndUpdate(
    sectionId,
    updatePayload,
    { new: true }
  );

  if (!updatedSection) {
    return res
      .status(404)
      .json({ success: false, message: "Section not found" });
  }

  res.status(200).json({
    success: true,
    message: "Event section updated successfully",
    data: updatedSection,
  });
});

module.exports = {
  createAnnualEventSection,
  getAnnualEventSection,
  updateAnnualEventSection,
  getAnnuallyEventSectionList,
};
