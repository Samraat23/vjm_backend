const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const { MonthlyEvent } = require("@models/events/monthly/list");
const {
  MonthlySubEventListModel,
} = require("@models/events/monthly/subEventList");
const EventSpeakingModel = require("@models/events/monthly/utils/eventSpeaking");
const SubEventScheduleModel = require("@models/events/monthly/utils/subEventSchedule");
const {
  SliderSubEventModel,
} = require("@models/events/monthly/utils/subEventSlider");
const {
  SubGalleryModel,
} = require("@models/events/monthly/utils/subGalleryEvent");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

//Controller to Create the Monthly Sub Event List
const createMonthlySubEvent = catchAsyncErrors(async (req, res, next) => {
  let {
    slug,
    name,
    eventId,
    shortDescription,
    sequence,
    videoLink,
    locationLink,
    startDateTime,
    endDateTime,
    metaTitle,
    contact,
    link,
    metaDescription,
    metaKeywords,
    content,
  } = req.body;

  const existingMonthlySubEvent = await MonthlySubEventListModel.findOne({
    name: name,
    slug: slug,
  });
  if (existingMonthlySubEvent) {
    return next(
      new ErrorHandler(
        "Montly Sub Event is Already Exists with Provided Name or Slug"
      )
    );
  }

  const monthlySubEvent = await MonthlySubEventListModel.create({
    slug: slug,
    name: name,
    eventId: eventId,
    shortDescription: shortDescription,
    metaTitle: metaTitle,
    metaDescription: metaDescription,
    metaKeywords: metaKeywords,
    videoLink: videoLink,
    startDateTime: startDateTime,
    endDateTime: endDateTime,
    link: link,
    locationLink: locationLink,
    contact: contact,
    sequence: sequence,
    content: content && JSON.parse(content),
  });

  res.status(200).json({
    success: true,
    monthlySubEvent,
    message: "Monthly Sub Event List is Created Successfully",
  });
});

// Controller To Get Monthy Sub Event List
const getMonthlySubEventList = catchAsyncErrors(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

  const skip = (page - 1) * limit;

  const eventId = req.params.eventId;
  const query = {
    eventId: eventId,
  };

  let monthlySubEventList = await MonthlySubEventListModel.find(query)
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 });

  const totalCount = await MonthlySubEventListModel.find(
    query
  ).countDocuments();

  if (!monthlySubEventList) {
    return next(
      new ErrorHandler("No Monthly Sub Event List are Found or Fetched", 400)
    );
  }

  res.status(200).json({
    success: true,
    message: "All Monthly Sub Event List is Fetched Successfully",
    monthlySubEventList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalMonthlySubEvents: totalCount,
  });
});

// Controller To Get Single Montly Pooja Event List
const getSingleMonthlySubEventList = catchAsyncErrors(
  async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const eventId = req.params.subEventId;

    let existingMonthlySubEvent = await MonthlySubEventListModel.findById(
      eventId
    ).lean();

    if (!existingMonthlySubEvent) {
      return new ErrorHandler(
        "Monthly Sub Event List Doesn't Existing or Found",
        404
      );
    }

    res.status(200).json({
      success: true,
      message: "Monthly Sub Event List is Fetched Successfully",
      monthlySubEventData: existingMonthlySubEvent,
    });
  }
);

//Controller To Update Monthly Sub Events
const updateMonthlySubEvent = catchAsyncErrors(async (req, res, next) => {
  const eventId = req.params.eventId;
  let {
    slug,
    name,
    shortDescription,
    sequence,
    startDateTime,
    endDateTime,
    videoLink,
    metaTitle,
    contact,
    link,
    locationLink,
    metaDescription,
    metaKeywords,
    content,
    active,
  } = req.body;

  // Fetch the existing Pooja List
  const existingMonthlySubEvent = await MonthlySubEventListModel.findById(
    eventId
  );
  if (!existingMonthlySubEvent) {
    return next(
      new ErrorHandler("Existing Monthly Sub Event is Not Found", 400)
    );
  }

  // Update Pooja List Details
  if (name) existingMonthlySubEvent.name = name;
  if (content) existingMonthlySubEvent.content = JSON.parse(content);
  if (shortDescription)
    existingMonthlySubEvent.shortDescription = shortDescription;
  if (active !== null && active !== undefined)
    existingMonthlySubEvent.active = active;
  if (slug) existingMonthlySubEvent.slug = slug;
  if (link) existingMonthlySubEvent.link = link;
  if (locationLink) existingMonthlySubEvent.locationLink = locationLink;
  if (videoLink) existingMonthlySubEvent.videoLink = videoLink;
  if (contact) existingMonthlySubEvent.contact = contact;
  if (metaTitle) existingMonthlySubEvent.metaTitle = metaTitle;
  if (metaDescription)
    existingMonthlySubEvent.metaDescription = metaDescription;
  if (metaKeywords) existingMonthlySubEvent.metaKeywords = metaKeywords;
  if (sequence) existingMonthlySubEvent.sequence = sequence;
  if (startDateTime) existingMonthlySubEvent.startDateTime = startDateTime;
  if (endDateTime) existingMonthlySubEvent.endDateTime = endDateTime;

  await existingMonthlySubEvent.save();

  res.status(200).json({
    success: true,
    message: "Monthly Pooja Sub Event is Updated Successfully",
    existingMonthlySubEvent,
  });
});

// Controller to get the Sub Event List based on the Event Id
const getMonthlySubEventListBasedOnEventId = catchAsyncErrors(
  async (req, res, next) => {
    const slug = req.params.slug;
    const selectedLanguage = req.query.selectedLanguage || "en";

    const existingMonthlyEvent = await MonthlyEvent.findOne({ slug: slug });

    if (!existingMonthlyEvent) {
      return next(
        new ErrorHandler("No Monthly Event is Found of Fetched", 404)
      );
    }

    const query = {
      eventId: existingMonthlyEvent?._id,
      active: true,
    };

    let monthlySubEventList = await MonthlySubEventListModel.find(query).sort({
      sequence: 1,
    });

    if (!monthlySubEventList) {
      return next(
        new ErrorHandler("No Monthly Sub Event List are Found or Fetched", 400)
      );
    }

    const formattedData = monthlySubEventList.map((event) => {
      const formattedEvent = {
        ...event._doc,
        content: {
          title: event.content.title[selectedLanguage],
          location: event.content.location[selectedLanguage],
          date: event.content.date[selectedLanguage],
          time: event.content.time[selectedLanguage],
          video: event.content.video?.[selectedLanguage],
        },
      };

      return formattedEvent;
    });

    res.status(200).json({
      success: true,
      message: "All Monthly Sub Event List is Fetched Successfully",
      data: formattedData,
    });
  }
);

// Controller to get the single sub monthly event
const getSingleSubEventCompleteDataForUser = catchAsyncErrors(
  async (req, res, next) => {
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const slug = req.params.subEventSlug;

    let sliderData = [];
    let scheduleData = [];
    let speakerData = [];
    let galleryData = [];

    const existingMonthlySubEvent = await MonthlySubEventListModel.findOne({
      slug: slug,
    }).lean();

    const existingMonthlySubEventData = {
      ...existingMonthlySubEvent,
      content: {
        title:
          existingMonthlySubEvent?.content?.title &&
          existingMonthlySubEvent.content.title[selectedLanguage]
            ? existingMonthlySubEvent.content.title[selectedLanguage]
            : "",
        location:
          existingMonthlySubEvent?.content?.location &&
          existingMonthlySubEvent.content.location[selectedLanguage]
            ? existingMonthlySubEvent.content.location[selectedLanguage]
            : "",
        date:
          existingMonthlySubEvent?.content?.date &&
          existingMonthlySubEvent.content.date[selectedLanguage]
            ? existingMonthlySubEvent.content.date[selectedLanguage]
            : "",
        time:
          existingMonthlySubEvent?.content?.time &&
          existingMonthlySubEvent.content.time[selectedLanguage]
            ? existingMonthlySubEvent.content.time[selectedLanguage]
            : "",
        about:
          existingMonthlySubEvent?.content?.about &&
          existingMonthlySubEvent.content.about[selectedLanguage]
            ? existingMonthlySubEvent.content.about[selectedLanguage]
            : "",
        video:
          existingMonthlySubEvent?.content?.video &&
          existingMonthlySubEvent.content.video[selectedLanguage]
            ? existingMonthlySubEvent.content.video[selectedLanguage]
            : "",
      },
    };

    if (!existingMonthlySubEvent) {
      return new ErrorHandler(
        "No Monthly Sub Event List or Data is Found ",
        404
      );
    }

    // Slider Section
    const existingSubEventSliders = await SliderSubEventModel.find({
      subEventId: existingMonthlySubEvent?._id,
      active: true,
    })
      .sort({
        sequence: -1,
      })
      .lean();

    sliderData = await Promise.all(
      existingSubEventSliders?.map(async (slider) => ({
        ...slider,
        sliderImage: await getFullS3Url(slider?.sliderImage),
      }))
    );

    //Schedule Data Section
    const existingSchedules = await SubEventScheduleModel.find({
      subEventId: existingMonthlySubEvent?._id,
      active: true,
    }).lean();

    if (existingSchedules) {
      scheduleData = await Promise.all(
        existingSchedules?.map(async (schedule) => ({
          ...schedule,
          content: {
            title:
              schedule?.content?.title &&
              schedule.content.title[selectedLanguage]
                ? schedule.content.title[selectedLanguage]
                : "",
            location:
              schedule?.content?.location &&
              schedule.content.location[selectedLanguage]
                ? schedule.content.location[selectedLanguage]
                : "",
            dateTime:
              schedule?.content?.dateTime &&
              schedule.content.dateTime[selectedLanguage]
                ? schedule.content.dateTime[selectedLanguage]
                : "",
          },
          logoImage:
            schedule?.logoImage && (await getFullS3Url(schedule?.logoImage)),
        }))
      );
    }

    // Who Speaking Section
    const existingSpeakerList = await EventSpeakingModel.find({
      subEventId: existingMonthlySubEvent?._id,
      active: true,
    }).lean();

    speakerData = await Promise.all(
      existingSpeakerList?.map(async (speaker) => ({
        ...speaker,
        content: {
          title:
            speaker?.content?.title && speaker?.content?.title[selectedLanguage]
              ? speaker?.content?.title[selectedLanguage]
              : "",
        },
        logoImage:
          speaker?.logoImage && (await getFullS3Url(speaker?.logoImage)),
      }))
    );

    // Gallery Section Data
    const existingGalleryList = await SubGalleryModel.find({
      subEventId: existingMonthlySubEvent?._id,
      active: true,
    }).lean();

    galleryData = await Promise.all(
      existingGalleryList?.map(async (gallery) => ({
        ...gallery,
        value:
          gallery.type === "image"
            ? await getFullS3Url(gallery?.value)
            : gallery.value,
      }))
    );

    return res.status(200).json({
      success: true,
      message: "Single Sub Event is Fetched Successfully",
      data: existingMonthlySubEventData,
      sliderData: sliderData,
      scheduleData: scheduleData,
      speakerData: speakerData,
      galleryData: galleryData,
    });
  }
);

module.exports = {
  createMonthlySubEvent,
  getMonthlySubEventList,
  getSingleMonthlySubEventList,
  updateMonthlySubEvent,
  getMonthlySubEventListBasedOnEventId,
  getSingleSubEventCompleteDataForUser,
};
