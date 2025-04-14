const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const {
  EventSectionModel,
} = require("../../../../models/events/annually/utils/sections");
const { cleanS3Path } = require("../../../../utils/configUtils/cleanPathURL");
const { getFullS3Url } = require("../../../../utils/generateS3FullURL");

// Create a new event section
const createAnnualEventSection = catchAsyncErrors(async (req, res) => {
  let {
    eventId,
    name,
    sequence,
    scrollCSSId,
    designState,
    design1,
    design2,
    design3,
    design4,
    design11,
  } = req.body;

  // Parse stringified sections
  const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

  designState = parseJSON(designState);
  design1 = parseJSON(design1);
  design2 = parseJSON(design2);
  design3 = parseJSON(design3);
  design4 = parseJSON(design4);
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

    if (designState?.design3 && design3) {
      processImageFieldForClean(design3.headerSection, "bottomImage");
      processImageFieldForClean(
        design2.backgroundSection.backgroundImage,
        "backgroundImage"
      );
      if (Array.isArray(design3.logoSection)) {
        design3.logoSection.forEach((item) =>
          processImageFieldForClean(item, "logoImage")
        );
      }
    }
    //desgin 4
    if (designState?.design4 && design4) {
      processImageFieldForClean(
        design4.featuredImageSection.featuredImage,
        "featuredImage"
      );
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
  normalizeOverviewList(design4);
  normalizeExtraDetails(design2);
  normalizeExtraDetails(design3);
  normalizeMultiVideoSection(design11); // For design11
  cleanDesignImages();

  // Create new Event Section document
  const newSection = new EventSectionModel({
    eventId,
    name,
    sequence,
    scrollCSSId,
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
  const sectionId = req.params.sectionId;

  const section = await EventSectionModel.findById(sectionId);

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

  // Handle design1
  if (designState.design1 && updatedData.design1) {
    await processImageField(
      updatedData.design1.featuredImageSection,
      "featuredImage"
    );
  }
  // Handle design2
  if (designState.design2 && updatedData.design2) {
    await processImageField(
      updatedData.design2.featuredImageSection,
      "featuredImage"
    );
  }
  // Handle design3
  if (designState.design3 && updatedData.design3) {
    await processImageField(
      updatedData.design3.featuredImageSection,
      "featuredImage"
    );
  }
  // Handle design4
  if (designState.design4 && updatedData.design4) {
    await processImageField(
      updatedData.design4.featuredImageSection,
      "featuredImage"
    );
  }
  // Handle design11
  if (designState.design11 && updatedData.design11) {
    await processImageField(updatedData.design11.headerSection, "bottomImage");
    await processImageField(updatedData.design11.headerSection, "leftImage");
    await processImageField(updatedData.design11.headerSection, "rightImage");

    if (updatedData?.design11?.detailSection?.buttonActive) {
      await processImageField(
        updatedData.design11.detailSection,
        "buttonLogoImage"
      );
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
  let {
    designState,
    name,
    sequence,
    active,
    scrollCSSId,
    design1,
    design2,
    design3,
    design4,
    design11,
  } = req.body;

  active = String(active).toLowerCase() === "true";

  // Parse stringified sections
  const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

  designState = parseJSON(designState);
  design1 = parseJSON(design1);
  design2 = parseJSON(design2);
  design3 = parseJSON(design3);
  design4 = parseJSON(design4);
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
    }

    if (designState?.design2 && design2) {
      processImageFieldForClean(design2.featuredImageSection, "featuredImage");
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
    if (designState?.design4 && design4) {
      processImageFieldForClean(design4.featuredImageSection, "featuredImage");
    }

    if (designState?.design11 && design11) {
      processImageFieldForClean(design11.headerSection, "bottomImage");
      processImageFieldForClean(design11.headerSection, "leftImage");
      processImageFieldForClean(design11.headerSection, "rightImage");
      if (design11.detailSection.buttonActive) {
        processImageFieldForClean(
          design11.headerSection.detailSection,
          "buttonLogoImage"
        );
      }
    }
  };

  // Normalize and clean
  normalizeOverviewList(design1);
  normalizeOverviewList(design2);
  normalizeOverviewList(design3);
  normalizeOverviewList(design4);
  normalizeExtraDetails(design2);
  normalizeExtraDetails(design3);
  normalizeMultiVideoSection(design11);
  cleanDesignImages();

  // Construct update payload
  const updatePayload = {
    ...(name && { name }),
    ...(sequence !== undefined && { sequence }),
    ...(scrollCSSId && { scrollCSSId }),
    active,
    ...(designState && { designState }),
    ...(design1 && { design1 }),
    ...(design2 && { design2 }),
    ...(design3 && { design3 }),
    ...(design4 && { design4 }),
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
