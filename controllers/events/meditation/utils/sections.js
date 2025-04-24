const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const {
  MeditationEvent,
} = require("../../../../models/events/meditation/list");
const {
  MeditationEventSectionModel,
} = require("../../../../models/events/meditation/utils/sections");
const { cleanS3Path } = require("../../../../utils/configUtils/cleanPathURL");
const {
  replaceImagePathsWithFullUrl,
} = require("@utils/configUtils/generateFullURL");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

// Create a new event section
const createMeditationEventSection = catchAsyncErrors(async (req, res) => {
  let {
    eventId,
    name,
    sequence,
    scrollCSSId,
    designState,
    hero1,
    design1,
    design2,
    design3,
    design4,
    design5,
    design6,
    design7,
    design8,
    design9,
    design10,
    design11,
    design12,
    design13,
    design14,
    design15,
    design16,
    design17,
    design18,
    design19,
    design20,
    design21,
    design22,
    design23,
    design24,
    design25,
    design26,
    design27,
    design28,
    design29,
    design30,
    design31,
    design32,
    design33,
    design34,
    design35,
    design36,
    design37,
    design38,
    design39,
    heading1,
    heading2,
    heading3,
    heading4,
    heading5,
    faq1,
    faq2,
    faq3,
    donation,
    overview,
  } = req.body;

  console.log("req body of sections....", req.body);
  // Parse stringified sections
  const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

  designState = parseJSON(designState);
  hero1 = parseJSON(hero1);
  design1 = parseJSON(design1);
  design2 = parseJSON(design2);
  design3 = parseJSON(design3);
  design4 = parseJSON(design4);
  design5 = parseJSON(design5);
  design6 = parseJSON(design6);
  design7 = parseJSON(design7);
  design8 = parseJSON(design8);
  design9 = parseJSON(design9);
  design10 = parseJSON(design10);
  design11 = parseJSON(design11);
  design12 = parseJSON(design12);
  design13 = parseJSON(design13);
  design14 = parseJSON(design14);
  design15 = parseJSON(design15);
  design16 = parseJSON(design16);
  design17 = parseJSON(design17);
  design18 = parseJSON(design18);
  design19 = parseJSON(design19);
  design20 = parseJSON(design20);
  design21 = parseJSON(design21);
  design22 = parseJSON(design22);
  design23 = parseJSON(design23);
  design24 = parseJSON(design24);
  design25 = parseJSON(design25);
  design26 = parseJSON(design26);
  design27 = parseJSON(design27);
  design28 = parseJSON(design28);
  design29 = parseJSON(design29);
  design30 = parseJSON(design30);
  design31 = parseJSON(design31);
  design32 = parseJSON(design32);
  design33 = parseJSON(design33);
  design34 = parseJSON(design34);
  design35 = parseJSON(design35);
  design36 = parseJSON(design36);
  design37 = parseJSON(design37);
  design38 = parseJSON(design38);
  design39 = parseJSON(design39);
  heading1 = parseJSON(heading1);
  heading2 = parseJSON(heading2);
  heading3 = parseJSON(heading3);
  heading4 = parseJSON(heading4);
  heading5 = parseJSON(heading5);
  faq1 = parseJSON(faq1);
  faq2 = parseJSON(faq2);
  faq3 = parseJSON(faq3);
  donation = parseJSON(donation);
  overview = parseJSON(overview);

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

  const normalizeExtraCardDetails = (design) => {
    if (
      design?.detailSection?.cardSection &&
      typeof design.detailSection.cardSection === "object"
    ) {
      design.detailSection.cardSection = Object.values(
        design.detailSection.cardSection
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

  const normalizeMultiImageVideoSection = (design) => {
    if (
      design?.multipleImageVideoSection?.contentItems &&
      typeof design.multipleImageVideoSection?.contentItems === "object" &&
      !Array.isArray(design.multipleImageVideoSection?.contentItems)
    ) {
      design.multipleImageVideoSection.contentItems = Object.values(
        design.multipleImageVideoSection.contentItems
      );
    }
  };

  const normalizeMultiLogoSection = (design) => {
    if (
      design?.logoSection &&
      typeof design.logoSection === "object" &&
      !Array.isArray(design.logoSection)
    ) {
      design.logoSection = Object.values(design.logoSection);
    }
  };

  const normalizeMultiCardSection = (design) => {
    if (
      design?.cardSection &&
      typeof design.cardSection === "object" &&
      !Array.isArray(design.cardSection)
    ) {
      design.cardSection = Object.values(design.cardSection);
    }
  };

  const normalizeCardDetailsList = (design) => {
    if (design?.cardSection && typeof design.cardSection === "object") {
      design.cardSection = Object.values(design.cardSection);
    }
  };

  const normalizeDetailSection = (design) => {
    if (design?.detailSection && typeof design.detialSection === "object") {
      design.detailSection = Object.values(design.detailSection);
    }
  };

  const processImageFieldForClean = (obj, field) => {
    if (obj?.[field]) {
      obj[field] = cleanS3Path(obj[field]);
    }
  };

  const cleanDesignImages = () => {
    if (designState?.design1 && design1) {
      if (design1?.featuredDataSection?.type === "image") {
        processImageFieldForClean(design1.featuredDataSection, "value");
      }
      processImageFieldForClean(design1.detailSectionSchema, "buttonLogoImage");
    }

    if (designState?.design2 && design2) {
      processImageFieldForClean(
        design2.backgroundSection.backgroundImage,
        "backgroundImage"
      );
    }

    if (designState?.design3 && design3) {
      processImageFieldForClean(design3.backgroundSection, "backgroundImage");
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

    if (designState?.design6 && design6) {
      processImageFieldForClean(design6.featuredImageSection, "featuredImage");
    }
    //design 7
    if (designState?.design7 && design7) {
      processImageFieldForClean(design7.backgroundSection, "backgroundImage");
      if (Array.isArray(design7.cardSection)) {
        design7.cardSection.forEach((item) =>
          processImageFieldForClean(item, "cardImage")
        );
      }
    }
    //design 8
    if (designState?.design8 && design8) {
      processImageFieldForClean(design8.backgroundSection, "backgroundImage");
      if (Array.isArray(design8.multipleImageVideoSection.contentItems)) {
        design8.multipleImageVideoSection.contentItems.forEach((item) =>
          processImageFieldForClean(item, "value")
        );
      }
    }
    //design 10
    if (designState?.design10 && design10) {
      processImageFieldForClean(
        design10.backgroundSection.backgroundImage,
        "backgroundImage"
      );
    }
    // Design 11 Images
    if (designState?.design11 && design11) {
      processImageFieldForClean(design11.headerSection, "bottomImage");
      processImageFieldForClean(design11.headerSection, "leftImage");
      processImageFieldForClean(design11.headerSection, "rightImage");
    }

    //Design 12 Images
    if (designState?.design12 && design12?.backgroundSection.type === "image") {
      processImageFieldForClean(design12.backgroundSection, "value");
    }

    //Design 13 Images
    if (designState?.design13 && design13?.backgroundSection) {
      processImageFieldForClean(design13.backgroundSection, "backgroundImage");
      processImageFieldForClean(design13.detailSection, "detailAlignImage");
      processImageFieldForClean(design13.detailSection, "mainFeaturedImage");
    }
    //Design 9 Images
    if (designState?.design9 && design9?.backgroundSection) {
      processImageFieldForClean(design9.backgroundSection, "backgroundImage");
      processImageFieldForClean(design9.detailSection, "detailAlignImage");
      processImageFieldForClean(design9.detailSection, "mainFeaturedImage");
    }

    // For Design 14
    if (designState?.design14 && design14) {
      if (Array.isArray(design14.cardSection)) {
        design14.cardSection.forEach((item) =>
          processImageFieldForClean(item, "cardImage")
        );
      }
    }

    //Design 15 Images
    if (designState?.design15 && design15?.backgroundSection) {
      processImageFieldForClean(design15.backgroundSection, "backgroundImage");
      processImageFieldForClean(design15.detailSection, "buttonLogoImage");
    }

    // For Design 16
    if (designState?.design16 && design16) {
      processImageFieldForClean(design16.featuredImageSection, "featuredImage");
      processImageFieldForClean(design16.detailSection, "titleBackgroundImage");
    }
    // For Design 17
    if (designState?.design17 && design17) {
      if (Array.isArray(design17.cardSection)) {
        design17.cardSection.forEach((item) =>
          processImageFieldForClean(item, "cardImage")
        );
      }
    }
    //Design 18 Images
    if (designState?.design18 && design18) {
      processImageFieldForClean(design18.backgroundSection, "backgroundImage");
      processImageFieldForClean(design18.headerSection, "topImage");
      processImageFieldForClean(design18.featuredImageSection, "featuredImage");
    }

    // For Design 19
    if (designState?.design19 && design19) {
      processImageFieldForClean(design18.backgroundSection, "backgroundImage");
      if (Array.isArray(design19.cardSection)) {
        design19.cardSection.forEach((item) =>
          processImageFieldForClean(item, "cardImage")
        );
      }
    }

    //Design20
    if (designState?.design20 && design20) {
      processImageFieldForClean(design20.headingSection, "belowImage");
      if (design20.detailSection && Array.isArray(design20.detailSection)) {
        design20.detailSection.forEach((card) =>
          processImageFieldForClean(card, "cardImage")
        );
      }
    }

    //Design23
    if (designState?.design23 && design23) {
      processImageFieldForClean(
        design23.backgroundSection,
        "deskBackgroundImage"
      );
      processImageFieldForClean(
        design23.backgroundSection,
        "mobBackgroundImage"
      );
    }

    //Design 27
    if (designState?.design27 && design27) {
      if (design27?.cardSection && Array.isArray(design27?.cardSection)) {
        design27?.cardSection?.forEach((card) => {
          processImageFieldForClean(card, "cardImage");
        });
      }
    }

    // Design 28
    if (designState?.design28 && design28) {
      processImageFieldForClean(design28.featuredImageSection, "firstImage");
      processImageFieldForClean(design28.featuredImageSection, "secondImage");
      processImageFieldForClean(design28.featuredImageSection, "thirdImage");
      processImageFieldForClean(design28.featuredImageSection, "fourthImage");
      processImageFieldForClean(design28.featuredImageSection, "fifthImage");
    }

    // Design 29
    if (designState?.design29 && design29) {
      processImageFieldForClean(design29.featuredImageSection, "featuredImage");
    }

    // Design 30
    if (designState?.design30 && design30) {
      processImageFieldForClean(design30.backgroundSection, "backgrondImage");
    }

    // Design 31
    if (designState?.design31 && design31) {
      processImageFieldForClean(design31.backgroundSection, "backgroundImage");
      processImageFieldForClean(design31.detailSection, "featuredImage");
    }

    // Design 33
    if (designState?.design33 && design33) {
      processImageFieldForClean(design33.featuredImageSection, "leftImage");
      processImageFieldForClean(design33.featuredImageSection, "midTopImage");
      processImageFieldForClean(
        design33.featuredImageSection,
        "midBottomImage"
      );
      processImageFieldForClean(design33.featuredImageSection, "rightImage");
    }

    // Design 39
    if (designState?.design39 && design39) {
      processImageFieldForClean(design39.featuredImageSection, "featuredImage");
    }

    //Heading 1
    if (designState?.heading1 && heading1) {
      processImageFieldForClean(heading1.headerSection, "leftImage");
      processImageFieldForClean(heading1.headerSection, "rightImage");
    }

    //Heading 2
    if (designState?.heading2 && heading2) {
      processImageFieldForClean(heading2.headerSection, "leftImage");
      processImageFieldForClean(heading2.headerSection, "rightImage");
      processImageFieldForClean(heading2.headerSection, "bottomImage");
    }

    //Heading 4
    if (designState?.heading4 && heading4) {
      processImageFieldForClean(heading4.headerSection, "bottomImage");
    }

    // Heading 5
    if (designState?.heading5 && heading5) {
      processImageFieldForClean(heading5.headerSection, "leftImage");
      processImageFieldForClean(heading5.headerSection, "rightImage");
    }
  };

  // Normalize & clean all sections
  normalizeMultiLogoSection(design3);
  normalizeMultiCardSection(design7);
  normalizeMultiImageVideoSection(design8);
  normalizeOverviewList(design10);
  normalizeExtraDetails(design10);
  normalizeDetailSection(design20);
  normalizeMultiVideoSection(design11); // For design11
  normalizeCardDetailsList(design14); // For Design 14
  normalizeCardDetailsList(design17); // For Design 17
  normalizeCardDetailsList(design19); // For Design 19
  normalizeExtraCardDetails(design24); // For Design 24
  normalizeCardDetailsList(design27); // For Design 27
  normalizeMultiCardSection(design29); // For Design 29

  cleanDesignImages();

  // Create new Event Section document
  const newSection = new MeditationEventSectionModel({
    eventId,
    name,
    sequence,
    scrollCSSId,
    designState,
    hero1,
    design1,
    design2,
    design3,
    design4,
    design5,
    design6,
    design7,
    design8,
    design9,
    design10,
    design11,
    design12,
    design13,
    design14,
    design15,
    design16,
    design17,
    design18,
    design19,
    design20,
    design21,
    design22,
    design23,
    design24,
    design25,
    design26,
    design27,
    design28,
    design29,
    design30,
    design31,
    design32,
    design33,
    design34,
    design35,
    design36,
    design37,
    design38,
    design39,
    heading1,
    heading2,
    heading3,
    heading4,
    heading5,
    faq1,
    faq2,
    faq3,
    donation,
    overview,
  });

  await newSection.save();

  res.status(201).json({
    success: true,
    message: "Event section created successfully",
    data: newSection,
  });
});

const getMeditationEventSection = catchAsyncErrors(async (req, res) => {
  const sectionId = req.params.sectionId;

  const section = await MeditationEventSectionModel.findById(sectionId);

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
    if (updatedData?.design1?.featuredDataSection?.type === "image") {
      await processImageField(updatedData.design1.featuredDataSection, "value");
    }
    await processImageField(
      updatedData.design1.detailSection,
      "buttonLogoImage"
    );
  }
  // Handle design2
  if (designState.design2 && updatedData.design2) {
    await processImageField(
      updatedData.design2.backgroundSection,
      "backgroundImage"
    );
    await processImageField(
      updatedData.design2.detailSection,
      "buttonLogoImage"
    );
  }
  // Handle design3
  if (designState.design3 && updatedData.design3) {
    await processImageField(
      updatedData.design3.backgroundSection,
      "backgroundImage"
    );

    if (Array.isArray(updatedData.design3.logoSection)) {
      for (let item of updatedData.design3.logoSection) {
        await processImageField(item, "logoImage");
      }
    }
  }

  // Handle design4
  if (designState.design4 && updatedData.design4) {
    await processImageField(
      updatedData.design4.featuredImageSection,
      "featuredImage"
    );

    await processImageField(
      updatedData.design4.detailSection,
      "buttonLogoImage"
    );
  }

  // Handle design6
  if (designState.design6 && updatedData.design6) {
    await processImageField(
      updatedData.design6.featuredImageSection,
      "featuredImage"
    );
    await processImageField(
      updatedData.design6.detailSection,
      "buttonLogoImage"
    );
  }
  // Handle design7
  if (designState.design7 && updatedData.design7) {
    await processImageField(
      updatedData.design7.backgroundSection,
      "backgroundImage"
    );
    if (Array.isArray(updatedData.design7.cardSection)) {
      for (let item of updatedData.design7.cardSection) {
        await processImageField(item, "cardImage");
      }
    }
  }

  // Handle design8
  if (designState.design8 && updatedData.design8) {
    await processImageField(
      updatedData.design8.backgroundSection,
      "backgroundImage"
    );

    let contentItems =
      updatedData?.design8?.multipleImageVideoSection?.contentItems;

    if (Array.isArray(contentItems) || contentItems?.length > 0) {
      updatedData.design8.multipleImageVideoSection.contentItems =
        await Promise.all(
          contentItems?.map(async (item) => {
            if (item && item?.type === "image" && item?.value) {
              return {
                type: item?.type,
                value: await getFullS3Url(item?.value),
              };
            }
            return item;
          })
        );
    }
  }
  // Handle design10
  if (designState.design10 && updatedData.design10) {
    await processImageField(
      updatedData.design10.backgroundSection,
      "backgroundImage"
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

  if (
    designState.design12 &&
    updatedData.design12?.backgroundSection?.type === "image"
  ) {
    await processImageField(updatedData.design12.backgroundSection, "value");
  }

  // Design 13
  if (designState.design13 && updatedData.design13) {
    await processImageField(
      updatedData.design13.backgroundSection,
      "backgroundImage"
    );

    await processImageField(
      updatedData.design13.detailSection,
      "detailAlignImage"
    );
    await processImageField(
      updatedData.design13.detailSection,
      "mainFeaturedImage"
    );
  }
  // Design 9
  if (designState.design9 && updatedData.design9) {
    await processImageField(
      updatedData.design9.backgroundSection,
      "backgroundImage"
    );

    await processImageField(
      updatedData.design9.detailSection,
      "detailAlignImage"
    );
    await processImageField(
      updatedData.design9.detailSection,
      "mainFeaturedImage"
    );
  }

  //Design 14
  if (designState.design14 && updatedData.design14) {
    if (Array.isArray(updatedData.design14.cardSection)) {
      for (let item of updatedData.design14.cardSection) {
        await processImageField(item, "cardImage");
      }
    }
  }

  // Design 15
  if (designState.design15 && updatedData.design15) {
    await processImageField(
      updatedData.design15.backgroundSection,
      "backgroundImage"
    );
    await processImageField(
      updatedData.design15.detailSection,
      "buttonLogoImage"
    );
  }

  // Design 16
  if (designState.design16 && updatedData.design16) {
    await processImageField(
      updatedData.design16.featuredImageSection,
      "featuredImage"
    );
    await processImageField(
      updatedData.design16.detailSection,
      "titleBackgroundImage"
    );
  }

  //Design 17
  if (designState.design17 && updatedData.design17) {
    if (Array.isArray(updatedData.design17.cardSection)) {
      for (let item of updatedData.design17.cardSection) {
        await processImageField(item, "cardImage");
      }
    }
  }

  //Design 18
  if (designState.design18 && updatedData.design18) {
    await processImageField(updatedData.design18.headingSection, "topImage");
    await processImageField(
      updatedData.design18.featuredImageSection,
      "featuredImage"
    );
    await processImageField(
      updatedData.design18.backgroundSection,
      "backgroundImage"
    );
  }

  //Design 19
  if (designState.design19 && updatedData.design19) {
    await processImageField(
      updatedData.design19.backgroundSection,
      "backgroundImage"
    );
    if (Array.isArray(updatedData.design19.cardSection)) {
      for (let item of updatedData.design19.cardSection) {
        await processImageField(item, "cardImage");
      }
    }
  }

  //design20
  if (designState.design20 && updatedData.design20) {
    await processImageField(updatedData.design20.headingSection, "belowImage");

    if (Array.isArray(updatedData.design20.detailSection)) {
      for (let item of updatedData.design20.detailSection) {
        await processImageField(item, "cardImage");
      }
    }
  }

  // Design 22
  if (designState.design22 && updatedData.design22) {
    await processImageField(
      updatedData.design22.backgroundSection,
      "deskBackgroundImage"
    );
    await processImageField(
      updatedData.design22.backgroundSection,
      "mobBackgroundImage"
    );
  }

  // Design 23
  if (designState.design23 && updatedData.design23) {
    await processImageField(
      updatedData.design23.backgroundSection,
      "deskBackgroundImage"
    );
    await processImageField(
      updatedData.design23.backgroundSection,
      "mobBackgroundImage"
    );
  }

  // Handle design27
  if (designState.design27 && updatedData.design27) {
    if (Array.isArray(updatedData.design27.cardSection)) {
      for (let item of updatedData.design27.cardSection) {
        await processImageField(item, "cardImage");
      }
    }
  }

  // Design 28
  if (designState.design28 && updatedData.design28) {
    await processImageField(
      updatedData.design28.featuredImageSection,
      "firstImage"
    );
    await processImageField(
      updatedData.design28.featuredImageSection,
      "secondImage"
    );
    await processImageField(
      updatedData.design28.featuredImageSection,
      "thirdImage"
    );
    await processImageField(
      updatedData.design28.featuredImageSection,
      "fourthImage"
    );
    await processImageField(
      updatedData.design28.featuredImageSection,
      "fifthImage"
    );
  }

  // Design 29
  if (designState?.design29 && updatedData?.design29) {
    await processImageField(
      updatedData.design29.featuredImageSection,
      "featuredImage"
    );
  }

  // Design 30
  if (designState.design30 && updatedData.design30) {
    await processImageField(
      updatedData.design30.backgroundSection,
      "backgroundImage"
    );
  }

  // Design 31
  if (designState.design31 && updatedData.design31) {
    await processImageField(
      updatedData.design31.backgroundSection,
      "backgroundImage"
    );
    await processImageField(
      updatedData.design31.detailSection,
      "featuredImage"
    );
  }

  // Design 33
  if (designState.design33 && updatedData.design33) {
    await processImageField(
      updatedData.design33.featuredImageSection,
      "leftImage"
    );
    await processImageField(
      updatedData.design33.featuredImageSection,
      "midTopImage"
    );
    await processImageField(
      updatedData.design33.featuredImageSection,
      "midBottomImage"
    );
    await processImageField(
      updatedData.design33.featuredImageSection,
      "rightImage"
    );
  }

  // Design 39
  if (designState.design39 && updatedData.design39) {
    await processImageField(
      updatedData.design39.featuredImageSection,
      "featuredImage"
    );
  }

  // Heading 1
  if (designState.heading1 && updatedData.heading1) {
    await processImageField(updatedData.heading1.headerSection, "leftImage");
    await processImageField(updatedData.heading1.headerSection, "rightImage");
  }

  // Heading 2
  if (designState.heading2 && updatedData.heading2) {
    await processImageField(updatedData.heading2.headerSection, "leftImage");
    await processImageField(updatedData.heading2.headerSection, "rightImage");
    await processImageField(updatedData.heading2.headerSection, "bottomImage");
  }

  // Heading 4
  if (designState.heading4 && updatedData.heading4) {
    await processImageField(updatedData.heading4.headerSection, "bottomImage");
  }

  // Heading 5
  if (designState.heading5 && updatedData.heading5) {
    await processImageField(updatedData.heading5.headerSection, "leftImage");
    await processImageField(updatedData.heading5.headerSection, "rightImage");
  }

  res.status(200).json({
    success: true,
    message: "Event section fetched successfully",
    data: updatedData,
  });
});

// Get an event section by ID
const getMeditationEventSectionList = catchAsyncErrors(
  async (req, res, next) => {
    const eventId = req.params.eventId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const skip = (page - 1) * limit;

    let query = {
      eventId: eventId,
    };

    let sectionList = await MeditationEventSectionModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    let totalCount = await MeditationEventSectionModel.find(
      query
    ).countDocuments();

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
  }
);

// Update Meditation Event Section
const updateMeditationEventSection = catchAsyncErrors(async (req, res) => {
  const sectionId = req.params.sectionId;
  let {
    designState,
    name,
    sequence,
    active,
    scrollCSSId,
    hero1,
    design1,
    design2,
    design3,
    design4,
    design5,
    design6,
    design7,
    design8,
    design9,
    design10,
    design11,
    design12,
    design13,
    design14,
    design15,
    design16,
    design17,
    design18,
    design19,
    design20,
    design21,
    design22,
    design23,
    design24,
    design25,
    design26,
    design27,
    design28,
    design29,
    design30,
    design31,
    design32,
    design33,
    design34,
    design35,
    design36,
    design37,
    design38,
    design39,
    heading1,
    heading2,
    heading3,
    heading4,
    heading5,
    faq1,
    faq2,
    faq3,
    donation,
    overview,
  } = req.body;

  active = String(active).toLowerCase() === "true";

  // Parse stringified sections
  const parseJSON = (section) => (section ? JSON.parse(section) : undefined);

  designState = parseJSON(designState);
  hero1 = parseJSON(hero1);
  design1 = parseJSON(design1);
  design2 = parseJSON(design2);
  design3 = parseJSON(design3);
  design4 = parseJSON(design4);
  design5 = parseJSON(design5);
  design6 = parseJSON(design6);
  design7 = parseJSON(design7);
  design8 = parseJSON(design8);
  design9 = parseJSON(design9);
  design10 = parseJSON(design10);
  design11 = parseJSON(design11);
  design12 = parseJSON(design12);
  design13 = parseJSON(design13);
  design14 = parseJSON(design14);
  design15 = parseJSON(design15);
  design16 = parseJSON(design16);
  design17 = parseJSON(design17);
  design18 = parseJSON(design18);
  design19 = parseJSON(design19);
  design20 = parseJSON(design20);
  design21 = parseJSON(design21);
  design22 = parseJSON(design22);
  design23 = parseJSON(design23);
  design24 = parseJSON(design24);
  design25 = parseJSON(design25);
  design26 = parseJSON(design26);
  design27 = parseJSON(design27);
  design28 = parseJSON(design28);
  design29 = parseJSON(design29);
  design30 = parseJSON(design30);
  design31 = parseJSON(design31);
  design32 = parseJSON(design32);
  design33 = parseJSON(design33);
  design34 = parseJSON(design34);
  design35 = parseJSON(design35);
  design36 = parseJSON(design36);
  design37 = parseJSON(design37);
  design38 = parseJSON(design38);
  design39 = parseJSON(design39);
  heading1 = parseJSON(heading1);
  heading2 = parseJSON(heading2);
  heading3 = parseJSON(heading3);
  heading4 = parseJSON(heading4);
  heading5 = parseJSON(heading5);
  faq1 = parseJSON(faq1);
  faq2 = parseJSON(faq2);
  faq3 = parseJSON(faq3);
  donation = parseJSON(donation);
  overview = parseJSON(overview);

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

  const normalizeExtraCardDetails = (design) => {
    if (
      design?.detailSection?.cardSection &&
      typeof design.detailSection.cardSection === "object"
    ) {
      design.detailSection.cardSection = Object.values(
        design.detailSection.cardSection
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
  const normalizeMultiLogoSection = (design) => {
    if (
      design?.logoSection &&
      typeof design.logoSection === "object" &&
      !Array.isArray(design.logoSection)
    ) {
      design.logoSection = Object.values(design.logoSection);
    }
  };

  const normalizeDetailSection = (design) => {
    if (design?.detailSection && typeof design.detialSection === "object") {
      design.detailSection = Object.values(design.detailSection);
    }
  };

  const normalizeMultiCardSection = (design) => {
    if (
      design?.cardSection &&
      typeof design.cardSection === "object" &&
      !Array.isArray(design.cardSection)
    ) {
      design.cardSection = Object.values(design.cardSection);
    }
  };

  const normalizeCardDetailsList = (design) => {
    if (design?.cardSection && typeof design.cardSection === "object") {
      design.cardSection = Object.values(design.cardSection);
    }
  };

  const processImageFieldForClean = (obj, field) => {
    if (obj?.[field]) {
      obj[field] = cleanS3Path(obj[field]);
    }
  };

  const normalizeMultiImageVideoSection = (design) => {
    if (
      design?.multipleImageVideoSection?.contentItems &&
      typeof design.multipleImageVideoSection?.contentItems === "object" &&
      !Array.isArray(design.multipleImageVideoSection?.contentItems)
    ) {
      design.multipleImageVideoSection.contentItems = Object.values(
        design.multipleImageVideoSection.contentItems
      );
    }
  };

  const cleanDesignImages = () => {
    if (designState?.design1 && design1) {
      if (design1.featuredDataSection.type === "image") {
        processImageFieldForClean(design1.featuredDataSection, "value");
      }
      processImageFieldForClean(design1.detailSection, "buttonLogoImage");
    }

    if (designState?.design2 && design2) {
      processImageFieldForClean(design2.backgroundSection, "backgroundImage");
      processImageFieldForClean(design2.detailSection, "buttonLogoImage");
    }

    if (designState?.design3 && design3) {
      processImageFieldForClean(design3.backgroundSection, "backgroundImage");

      if (Array.isArray(design3.logoSection)) {
        design3.logoSection.forEach((item) =>
          processImageFieldForClean(item, "logoImage")
        );
      }
    }

    if (designState?.design4 && design4) {
      processImageFieldForClean(design4.featuredImageSection, "featuredImage");
      processImageFieldForClean(design4.detailSection, "buttonLogoImage");
    }

    if (designState?.design5 && design5) {
      processImageFieldForClean(design5.featuredImageSection, "featuredImage");
    }
    if (designState?.design6 && design6) {
      processImageFieldForClean(design6.featuredImageSection, "featuredImage");
      processImageFieldForClean(design6.detailSection, "buttonLogoImage");
    }

    //design 7
    if (designState?.design7 && design7) {
      processImageFieldForClean(design7.backgroundSection, "backgroundImage");
      if (Array.isArray(design7.cardSection)) {
        design7.cardSection.forEach((item) =>
          processImageFieldForClean(item, "cardImage")
        );
      }
    }

    //design 8
    if (designState?.design8 && design8) {
      processImageFieldForClean(design8.backgroundSection, "backgroundImage");
      if (Array.isArray(design8.multipleImageVideoSection.contentItems)) {
        design8.multipleImageVideoSection.contentItems.forEach((item) =>
          processImageFieldForClean(item, "value")
        );
      }
    }

    if (designState?.design10 && design10) {
      processImageFieldForClean(design10.backgroundSection, "backgroundImage");
    }

    if (designState?.design11 && design11) {
      processImageFieldForClean(design11.headerSection, "bottomImage");
      processImageFieldForClean(design11.headerSection, "leftImage");
      processImageFieldForClean(design11.headerSection, "rightImage");
      if (design11.detailSection.buttonActive) {
        processImageFieldForClean(design11.detailSection, "buttonLogoImage");
      }
    }

    //Design 12 Images
    if (designState?.design12 && design12?.backgroundSection.type === "image") {
      processImageFieldForClean(design12.backgroundSection, "value");
    }

    if (designState?.design13 && design13) {
      processImageFieldForClean(design13.backgroundSection, "bottomImage");
      processImageFieldForClean(design13.detailSection, "detailAlignImage");
      processImageFieldForClean(design13.detailSection, "mainFeaturedImage");
    }
    if (designState?.design9 && design9) {
      processImageFieldForClean(design9.backgroundSection, "bottomImage");
      processImageFieldForClean(design9.detailSection, "detailAlignImage");
      processImageFieldForClean(design9.detailSection, "mainFeaturedImage");
    }

    // For Design 14
    if (designState?.design14 && design14) {
      if (Array.isArray(design14.cardSection)) {
        design14.cardSection.forEach((item) =>
          processImageFieldForClean(item, "cardImage")
        );
      }
    }

    if (designState?.design15 && design15) {
      processImageFieldForClean(design15.backgroundSection, "backgroundImage");
      processImageFieldForClean(design15.detailSection, "buttonLogoImage");
    }

    if (designState?.design16 && design16) {
      processImageFieldForClean(design16.featuredImageSection, "featuredImage");
      processImageFieldForClean(design16.detailSection, "titleBackgroundImage");
    }

    // Design 17
    if (designState?.design17 && design17) {
      if (Array.isArray(design17.cardSection)) {
        design17.cardSection.forEach((item) =>
          processImageFieldForClean(item, "cardImage")
        );
      }
    }

    // Design 18
    if (designState?.design18 && design18) {
      processImageFieldForClean(design18.backgroundSection, "backgroundImage");
      processImageFieldForClean(design18.headingSection, "topImage");
      processImageFieldForClean(design18.featuredImageSection, "featuredImage");
    }

    // For Design 19
    if (designState?.design19 && design19) {
      processImageFieldForClean(design18.backgroundSection, "backgroundImage");
      if (Array.isArray(design19.cardSection)) {
        design19.cardSection.forEach((item) =>
          processImageFieldForClean(item, "cardImage")
        );
      }
    }

    //design20
    if (designState?.design20 && design20) {
      processImageFieldForClean(design20.headingSection, "belowImage");

      if (Array.isArray(design20.detailSection)) {
        design20.detailSection.forEach((item) =>
          processImageFieldForClean(item, "cardImage")
        );
      }
    }

    // Design 22
    if (designState?.design22 && design22) {
      processImageFieldForClean(
        design22.backgroundSection,
        "deskBackgroundImage"
      );
      processImageFieldForClean(
        design22.backgroundSection,
        "mobBackgroundImage"
      );
    }

    //Design 23
    if (designState?.design23 && design23) {
      processImageFieldForClean(
        design23.backgroundSection,
        "deskBackgroundImage"
      );
      processImageFieldForClean(
        design23.backgroundSection,
        "mobBackgroundImage"
      );
    }

    //Design 27
    if (designState?.design27 && design27) {
      if (design27?.cardSection && Array.isArray(design27?.cardSection)) {
        design27?.cardSection?.forEach((card) => {
          processImageFieldForClean(card, "cardImage");
        });
      }
    }

    // Design 28
    if (designState?.design28 && design28) {
      processImageFieldForClean(design28.featuredImageSection, "firstImage");
      processImageFieldForClean(design28.featuredImageSection, "secondImage");
      processImageFieldForClean(design28.featuredImageSection, "thirdImage");
      processImageFieldForClean(design28.featuredImageSection, "fourthImage");
      processImageFieldForClean(design28.featuredImageSection, "fifthImage");
    }

    // Design 29
    if (designState?.design29 && design29) {
      processImageFieldForClean(design29.featuredImageSection, "featuredImage");
    }

    // Design 30
    if (designState?.design30 && design30) {
      processImageFieldForClean(design30.backgroundSection, "backgrondImage");
    }

    // Design 31
    if (designState?.design31 && design31) {
      processImageFieldForClean(design31.backgroundSection, "backgroundImage");
      processImageFieldForClean(design31.detailSection, "featuredImage");
    }

    // Design 33
    if (designState?.design33 && design33) {
      processImageFieldForClean(design33.featuredImageSection, "leftImage");
      processImageFieldForClean(design33.featuredImageSection, "midTopImage");
      processImageFieldForClean(
        design33.featuredImageSection,
        "midBottomImage"
      );
      processImageFieldForClean(design33.featuredImageSection, "rightImage");
    }

    // Design 39
    if (designState?.design39 && design39) {
      processImageFieldForClean(design39.featuredImageSection, "featuredImage");
    }

    //Heading 1
    if (designState?.heading1 && heading1) {
      processImageFieldForClean(heading1.headerSection, "leftImage");
      processImageFieldForClean(heading1.headerSection, "rightImage");
    }

    //Heading 2
    if (designState?.heading2 && heading2) {
      processImageFieldForClean(heading2.headerSection, "leftImage");
      processImageFieldForClean(heading2.headerSection, "rightImage");
      processImageFieldForClean(heading2.headerSection, "bottomImage");
    }

    //Heading 4
    if (designState?.heading4 && heading4) {
      processImageFieldForClean(heading4.headerSection, "bottomImage");
    }

    //Heading 5
    if (designState?.heading5 && heading5) {
      processImageFieldForClean(heading5.headerSection, "leftImage");
      processImageFieldForClean(heading5.headerSection, "rightImage");
    }
  };

  // Normalize and clean
  normalizeMultiLogoSection(design3);
  normalizeMultiCardSection(design7);
  normalizeMultiImageVideoSection(design8);
  normalizeOverviewList(design9);
  normalizeOverviewList(design10);
  normalizeExtraDetails(design10);
  normalizeMultiCardSection(design7);
  normalizeMultiVideoSection(design11);
  normalizeCardDetailsList(design14);
  normalizeCardDetailsList(design17);
  normalizeCardDetailsList(design19);
  normalizeDetailSection(design20);
  normalizeExtraCardDetails(design24);
  normalizeCardDetailsList(design27);
  normalizeMultiCardSection(design29);
  cleanDesignImages();

  // Construct update payload
  const updatePayload = {
    ...(name && { name }),
    ...(sequence !== undefined && { sequence }),
    ...(scrollCSSId && { scrollCSSId }),
    active,
    ...(designState && { designState }),
    ...(hero1 && { hero1 }),
    ...(design1 && { design1 }),
    ...(design2 && { design2 }),
    ...(design3 && { design3 }),
    ...(design4 && { design4 }),
    ...(design5 && { design5 }),
    ...(design6 && { design6 }),
    ...(design7 && { design7 }),
    ...(design8 && { design8 }),
    ...(design9 && { design9 }),
    ...(design10 && { design10 }),
    ...(design11 && { design11 }),
    ...(design12 && { design12 }),
    ...(design13 && { design13 }),
    ...(design14 && { design14 }),
    ...(design15 && { design15 }),
    ...(design16 && { design16 }),
    ...(design17 && { design17 }),
    ...(design18 && { design18 }),
    ...(design19 && { design19 }),
    ...(design20 && { design20 }),
    ...(design21 && { design21 }),
    ...(design22 && { design22 }),
    ...(design23 && { design23 }),
    ...(design24 && { design24 }),
    ...(design25 && { design25 }),
    ...(design26 && { design26 }),
    ...(design27 && { design27 }),
    ...(design28 && { design28 }),
    ...(design29 && { design29 }),
    ...(design30 && { design30 }),
    ...(design31 && { design31 }),
    ...(design32 && { design32 }),
    ...(design33 && { design33 }),
    ...(design34 && { design34 }),
    ...(design35 && { design35 }),
    ...(design36 && { design36 }),
    ...(design37 && { design37 }),
    ...(design38 && { design38 }),
    ...(design39 && { design39 }),
    ...(heading1 && { heading1 }),
    ...(heading2 && { heading2 }),
    ...(heading3 && { heading3 }),
    ...(heading4 && { heading4 }),
    ...(heading5 && { heading5 }),
    ...(faq1 && { faq1 }),
    ...(faq2 && { faq2 }),
    ...(faq3 && { faq3 }),
    ...(donation && { donation }),
    ...(overview && { overview }),
  };

  const updatedSection = await MeditationEventSectionModel.findByIdAndUpdate(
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

// Get the Sections List Based on the Meditation Event Section
const getMeditationEventSectionForUser = catchAsyncErrors(
  async (req, res, next) => {
    const slug = req.params.slug;
    const selectedLanguage = req.query.selectedLanguage ?? "en";

    const existingMeditationEvent = await MeditationEvent.findOne({
      slug: slug,
      active: true,
    })
      .sort({ sequence: 1 })
      .lean();

    if (!existingMeditationEvent) {
      return next(
        new ErrorHandler("No Meditation Event Found with Provided Slug", 404)
      );
    }

    const query = {
      eventId: existingMeditationEvent._id,
      active: true,
    };

    const rawSections = await MeditationEventSectionModel.find(query)
      .sort({ sequence: 1 })
      .lean();

    // Recursive language filter
    const isLanguageSchema = (field) =>
      field &&
      typeof field === "object" &&
      Object.keys(field).some((key) => ["en", "hi"].includes(key));

    const filterLanguageFields = (obj) => {
      if (Array.isArray(obj)) return obj.map(filterLanguageFields);

      if (typeof obj === "object" && obj !== null) {
        const newObj = {};
        for (const [key, value] of Object.entries(obj)) {
          if (isLanguageSchema(value)) {
            newObj[key] = value[selectedLanguage] || "";
          } else if (typeof value === "object") {
            newObj[key] = filterLanguageFields(value);
          } else {
            newObj[key] = value;
          }
        }
        return newObj;
      }

      return obj;
    };

    const formattedSections = await Promise.all(
      rawSections.map(async (section) => {
        let selectedDesign = {};

        if (section.designState?.hero1) {
          selectedDesign = { hero1: filterLanguageFields(section.hero1) };
        } else if (section.designState?.design1) {
          selectedDesign = { design1: filterLanguageFields(section.design1) };
        } else if (section.designState?.design2) {
          selectedDesign = { design2: filterLanguageFields(section.design2) };
        } else if (section.designState?.design3) {
          selectedDesign = { design3: filterLanguageFields(section.design3) };
        } else if (section.designState?.design4) {
          selectedDesign = { design4: filterLanguageFields(section.design4) };
        } else if (section.designState?.design5) {
          selectedDesign = { design5: filterLanguageFields(section.design5) };
        } else if (section.designState?.design6) {
          selectedDesign = { design6: filterLanguageFields(section.design6) };
        } else if (section.designState?.design7) {
          selectedDesign = { design7: filterLanguageFields(section.design7) };
        } else if (section.designState?.design8) {
          selectedDesign = { design8: filterLanguageFields(section.design8) };
        } else if (section.designState?.design9) {
          selectedDesign = { design9: filterLanguageFields(section.design9) };
        } else if (section.designState?.design10) {
          selectedDesign = { design10: filterLanguageFields(section.design10) };
        } else if (section.designState?.design11) {
          selectedDesign = { design11: filterLanguageFields(section.design11) };
        } else if (section.designState?.design12) {
          selectedDesign = { design12: filterLanguageFields(section.design12) };
        } else if (section.designState?.design13) {
          selectedDesign = { design13: filterLanguageFields(section.design13) };
        } else if (section.designState?.design14) {
          selectedDesign = { design14: filterLanguageFields(section.design14) };
        } else if (section.designState?.design15) {
          selectedDesign = { design15: filterLanguageFields(section.design15) };
        } else if (section.designState?.design16) {
          selectedDesign = { design16: filterLanguageFields(section.design16) };
        } else if (section.designState?.design17) {
          selectedDesign = { design17: filterLanguageFields(section.design17) };
        } else if (section.designState?.design18) {
          selectedDesign = { design18: filterLanguageFields(section.design18) };
        } else if (section.designState?.design19) {
          selectedDesign = { design19: filterLanguageFields(section.design19) };
        } else if (section.designState?.design20) {
          selectedDesign = { design20: filterLanguageFields(section.design20) };
        } else if (section.designState?.design21) {
          selectedDesign = { design21: filterLanguageFields(section.design21) };
        } else if (section.designState?.design22) {
          selectedDesign = { design22: filterLanguageFields(section.design22) };
        } else if (section.designState?.design23) {
          selectedDesign = { design23: filterLanguageFields(section.design23) };
        } else if (section.designState?.design24) {
          selectedDesign = { design24: filterLanguageFields(section.design24) };
        } else if (section.designState?.design25) {
          selectedDesign = { design25: filterLanguageFields(section.design25) };
        } else if (section.designState?.design26) {
          selectedDesign = { design26: filterLanguageFields(section.design26) };
        } else if (section.designState?.design27) {
          selectedDesign = { design27: filterLanguageFields(section.design27) };
        } else if (section.designState?.design28) {
          selectedDesign = { design28: filterLanguageFields(section.design28) };
        } else if (section.designState?.design29) {
          selectedDesign = { design29: filterLanguageFields(section.design29) };
        } else if (section.designState?.design30) {
          selectedDesign = { design30: filterLanguageFields(section.design30) };
        } else if (section.designState?.design31) {
          selectedDesign = { design31: filterLanguageFields(section.design31) };
        } else if (section.designState?.design32) {
          selectedDesign = { design32: filterLanguageFields(section.design32) };
        } else if (section.designState?.design33) {
          selectedDesign = { design33: filterLanguageFields(section.design33) };
        } else if (section.designState?.design34) {
          selectedDesign = { design34: filterLanguageFields(section.design34) };
        } else if (section.designState?.design35) {
          selectedDesign = { design35: filterLanguageFields(section.design35) };
        } else if (section.designState?.design36) {
          selectedDesign = { design36: filterLanguageFields(section.design36) };
        } else if (section.designState?.design37) {
          selectedDesign = { design37: filterLanguageFields(section.design37) };
        } else if (section.designState?.design38) {
          selectedDesign = { design38: filterLanguageFields(section.design38) };
        } else if (section.designState?.design39) {
          selectedDesign = { design39: filterLanguageFields(section.design39) };
        } else if (section.designState?.heading1) {
          selectedDesign = { heading1: filterLanguageFields(section.heading1) };
        } else if (section.designState?.heading2) {
          selectedDesign = { heading2: filterLanguageFields(section.heading2) };
        } else if (section.designState?.heading3) {
          selectedDesign = { heading3: filterLanguageFields(section.heading3) };
        } else if (section.designState?.heading4) {
          selectedDesign = { heading4: filterLanguageFields(section.heading4) };
        } else if (section.designState?.heading5) {
          selectedDesign = { heading5: filterLanguageFields(section.heading5) };
        } else if (section.designState?.faq1) {
          selectedDesign = { faq1: filterLanguageFields(section.faq1) };
        } else if (section.designState?.faq2) {
          selectedDesign = { faq2: filterLanguageFields(section.faq2) };
        } else if (section.designState?.faq3) {
          selectedDesign = { faq3: filterLanguageFields(section.faq3) };
        } else if (section.designState?.donation) {
          selectedDesign = { donation: filterLanguageFields(section.donation) };
        } else if (section.designState?.overview) {
          selectedDesign = { overview: filterLanguageFields(section.overview) };
        }

        const sectionWithImages = await replaceImagePathsWithFullUrl(
          selectedDesign
        );

        return {
          _id: section._id,
          name: section.name,
          sequence: section.sequence,
          scrollCSSId: section.scrollCSSId,
          designState: section.designState,
          ...sectionWithImages,
        };
      })
    );

    return res.status(200).json({
      success: true,
      message: "All Sections Fetched Successfully",
      eventSectionList: formattedSections,
    });
  }
);

module.exports = {
  createMeditationEventSection,
  getMeditationEventSection,
  updateMeditationEventSection,
  getMeditationEventSectionList,
  getMeditationEventSectionForUser,
};
