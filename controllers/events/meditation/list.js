const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { MeditationEvent } = require("../../../models/events/meditation/list");
const ErrorHandler = require("../../../utils/errorHandler");


//Controller to Create the Meditation Event List
const createMeditationEvent = catchAsyncErrors(async (req, res, next) => {
  let {
    name,
    slug,
    backgroundType,
    value,
    scrollId,
    featheredImage,
    featheredImageAlignment,
    buttonStatus,
    buttonTitle,
    buttonLink,
    buttonAlignment,
    buttonTitleColor,
    buttonBackgroundColor,
    buttonIcon,
    contentSection,
    headerSectionStatus,
    headerContent,
  } = req.body;


  if (!name || !slug) {
    return next(
        new ErrorHandler(
            "Name and slug are required"
        )
    );
  }

  const existingMeditationEvent = await MeditationEvent.findOne({
    name: name,
    slug: slug,
  });

  if (existingMeditationEvent) {
    return next(
      new ErrorHandler(
        "Meditation Event is Already Exists with Provided Name or Slug"
      )
    );
  }

  let featheredImageURL;
  let buttonIconURL;
  if (featheredImage) {
    featheredImageURL = featheredImage[0]?.key;
  }
  if (buttonIcon) {
    buttonIconURL = buttonIcon[0]?.key;
  }
  
  const meditationEvent = await MeditationEvent.create({
    name: name,
    slug: slug,
    backgroundType: backgroundType,
    value: value,
    scrollId: scrollId,
    featheredImage:featheredImageURL,
    featheredImageAlignment:featheredImageAlignment,
    buttonStatus:buttonStatus,
    buttonTitle: buttonTitle & JSON.parse(buttonTitle),
    buttonLink,
    buttonAlignment,
    buttonTitleColor,
    buttonBackgroundColor,
    buttonIcon: buttonIconURL,
    contentSection: contentSection & JSON.parse(contentSection),
    headerSectionStatus,
    headerContent: headerContent & JSON.parse(headerContent),

  });

  res.status(200).json({
    success: true,
    meditationEvent,
    message: "Meditation Event List is Created Successfully",
  });
});

module.exports = {
    createMeditationEvent
};