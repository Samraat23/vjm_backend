const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const { AnnuallyEvent } = require("@models/events/annually/list");
const { CustomEventModel } = require("@models/events/custom/list");
const { MeditationEvent } = require("@models/events/meditation/list");
const { MonthlyEvent } = require("@models/events/monthly/list");
const {
  MonthlySubEventListModel,
} = require("@models/events/monthly/subEventList");
const { SpecialEvent } = require("@models/events/special/list");

// Controller to Get the Main Event Type Based on the Slug
const getMainEventTypeBasedOnSlug = catchAsyncErrors(async (req, res, next) => {
  const slug = req.params.slug;

  let data = null;
  let eventType = null;
  let subEvent = null;

  // Check in each model one by one
  data = await CustomEventModel.findOne({ slug });
  if (data) {
    eventType = data?.eventType;
    subEvent = false;
  }

  if (!data) {
    data = await MonthlyEvent.findOne({ slug });
    if (data) {
      eventType = "monthly";
      subEvent = false;
    }
  }

  if (!data) {
    return res.status(404).json({
      success: false,
      message: "No event found with the provided slug.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Event Data is Fetched Successfully",
    data,
    eventType,
    subEvent,
  });
});

// Controller to Get the Sub Event Based on the Slug
const getSubEventTypeBasedOnSlug = catchAsyncErrors(async (req, res, next) => {
  const slug = req.params.slug;

  let data = null;
  let eventType = null;
  let subEvent = null;

  // Check in each model one by one
  data = await MonthlySubEventListModel.findOne({ slug });
  if (data) {
    eventType = "monthly";
    subEvent = true;
  }

  if (!data) {
    return res.status(404).json({
      success: false,
      message: "No event found with the provided slug.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Sub Event Data is Fetched Successfully",
    data,
    eventType,
    subEvent,
  });
});

// Controller to Get the Header Event List of Annually, Meditation and Special
const getCustomEventHeaderForUser = catchAsyncErrors(async (req, res, next) => {
  const selectedLanguage = req.query.selectedLanguage ?? "en";

  const query = { active: true };

  const customEventList = await CustomEventModel.find(query);

  // Use reduce to split and format the data
  let { annuallyList, specialList, meditationList } = customEventList.reduce(
    (acc, event) => {
      const formattedEvent = {
        _id: event._id,
        name: event.name,
        slug: event.slug,
        eventType: event.eventType,
        title: event.title?.[selectedLanguage] || "", // Get based on selected language
        sequence: event.sequence,
        metaTitle: event.metaTitle,
        metaDescription: event.metaDescription,
        metaKeywords: event.metaKeywords,
        active: event.active,
      };

      if (event.eventType === "annually") {
        acc.annuallyList.push(formattedEvent);
      } else if (event.eventType === "special") {
        acc.specialList.push(formattedEvent);
      } else if (event.eventType === "meditation") {
        acc.meditationList.push(formattedEvent);
      }

      return acc;
    },
    { annuallyList: [], specialList: [], meditationList: [] }
  );

  // Sort each list by the sequence field
  annuallyList.sort((a, b) => a.sequence - b.sequence);
  specialList.sort((a, b) => a.sequence - b.sequence);
  meditationList.sort((a, b) => a.sequence - b.sequence);

  return res.status(200).json({
    success: true,
    message: "Custom Event Header List is Fetched Successfully",
    annuallyList,
    specialList,
    meditationList,
  });
});

module.exports = {
  getMainEventTypeBasedOnSlug,
  getSubEventTypeBasedOnSlug,
  getCustomEventHeaderForUser,
};
