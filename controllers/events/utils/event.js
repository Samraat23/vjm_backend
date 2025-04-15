const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { AnnuallyEvent } = require("../../../models/events/annually/list");
const { MeditationEvent } = require("../../../models/events/meditation/list");
const { MonthlyEvent } = require("../../../models/events/monthly/list");
const {
  MonthlySubEventListModel,
} = require("../../../models/events/monthly/subEventList");
const { SpecialEvent } = require("../../../models/events/special/list");

// Controller to Get the Main Event Type Based on the Slug
const getMainEventTypeBasedOnSlug = catchAsyncErrors(async (req, res, next) => {
  const slug = req.params.slug;

  let data = null;
  let eventType = null;
  let subEvent = null;

  // Check in each model one by one
  data = await AnnuallyEvent.findOne({ slug });
  if (data) {
    eventType = "annually";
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
    data = await SpecialEvent.findOne({ slug });
    if (data) {
      eventType = "special";
      subEvent = false;
    }
  }

  if (!data) {
    data = await MeditationEvent.findOne({ slug });
    if (data) {
      eventType = "meditation";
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

module.exports = { getMainEventTypeBasedOnSlug, getSubEventTypeBasedOnSlug };
