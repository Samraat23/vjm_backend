const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const ErrorHandler = require("../../utils/errorHandler");
const { generateImageUrl } = require("../../utils/configUtils/generateFullURL");
const {
  SliderActivityModel,
  SliderIconModel,
  HeroSlider,
} = require("../../models/yugrishiPoojaCenter/slider");
const { getFullS3Url } = require("../../utils/generateS3FullURL");

//Create controller for Activity
const createSliderActivity = catchAsyncErrors(async (req, res, next) => {
  let { name, title, sequence, active } = req.body;

  let ActivityImgURL;

  if (req.files) {
    let { activity_image } = req.files;
    if (activity_image) {
      ActivityImgURL = activity_image[0]?.key;
    }
  }

  const SliderActivityData = await SliderActivityModel.create({
    name,
    active,
    sequence,
    title: title ? JSON.parse(title) : undefined,
    activity_image: ActivityImgURL,
  });

  res.status(200).json({
    success: true,
    message: "Yugrishi Pooja Slider Activity is Creaated Successfully",
    SliderActivity: SliderActivityData,
  });
});

//Create controller for Icon Slider
const createSliderIcon = catchAsyncErrors(async (req, res, next) => {
  let { name, title, sequence, active } = req.body;

  let IconImgURL;

  if (req.files) {
    let { icon_image } = req.files;
    if (icon_image) {
      IconImgURL = icon_image[0]?.key;
    }
  }

  const SliderIconData = await SliderIconModel.create({
    name,
    active,
    sequence,
    title: title ? JSON.parse(title) : undefined,
    icon_image: IconImgURL,
  });

  res.status(200).json({
    success: true,
    message: "Yugrishi Pooja Slider Icon is Creaated Successfully",
    SliderIcon: SliderIconData,
  });
});

// Controller To Get All Activity Yugrishi Pooja
const getAllSliderActivityList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

  const skip = (page - 1) * limit;

  let query = {};
  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let SliderActivityList;
  if (req.query.exportData === "true") {
    SliderActivityList = await SliderActivityModel.find(query);
  } else {
    SliderActivityList = await SliderActivityModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await SliderActivityModel.find(query).countDocuments();

  if (!SliderActivityList) {
    return next(
      new ErrorHandler(
        "No Yugrishi Pooja SliderActivity are Found or Fetched",
        400
      )
    );
  }

  for (let SliderActivity of SliderActivityList) {
    if (SliderActivity.activity_image) {
      SliderActivity.activity_image = await getFullS3Url(
        SliderActivity.activity_image
      );
    }
  }

  res.status(200).json({
    success: true,
    message: "All Yugrishi Pooja SliderActivity List is Fetched Successfully",
    SliderActivityList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalActivitySlider: totalCount,
  });
});

// Controller To Get All Icon Yugrishi Pooja
const getAllSliderIconList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

  const skip = (page - 1) * limit;

  let query = {};
  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let SliderIconList;
  if (req.query.exportData === "true") {
    SliderIconList = await SliderIconModel.find(query);
  } else {
    SliderIconList = await SliderIconModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await SliderIconModel.find(query).countDocuments();

  if (!SliderIconList) {
    return next(
      new ErrorHandler("No Yugrishi Pooja SliderIcon are Found or Fetched", 400)
    );
  }

  for (let SliderIcon of SliderIconList) {
    if (SliderIcon.icon_image) {
      SliderIcon.icon_image = await getFullS3Url(SliderIcon.icon_image);
    }
  }

  res.status(200).json({
    success: true,
    message: "All Yugrishi Pooja SliderIcon List is Fetched Successfully",
    SliderIconList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalIconSlider: totalCount,
  });
});

// Controller To Get the Single Yugrishi Pooja Activity Slider
const getSingleSliderActivity = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const ActivityId = req.params.activityId;

  //finding the existing user from the database by user_ID
  const existingSliderActivity = await SliderActivityModel.findById(
    ActivityId
  ).lean();

  if (!existingSliderActivity) {
    return new ErrorHandler(
      "Yugrishi Pooja SliderActivity Doesn't Existing or Found",
      404
    );
  }

  if (existingSliderActivity) {
    existingSliderActivity.activity_image
      ? (existingSliderActivity.activity_image = await getFullS3Url(
          existingSliderActivity?.activity_image
        ))
      : existingSliderActivity?.activity_image;
  }

  res.status(200).json({
    success: true,
    message: "Yugrishi Pooja SliderActivity is Fetched Successfully",
    SliderActivityData: existingSliderActivity,
  });
});

// Controller To Get the Single Yugrishi Pooja Icon Slider
const getSingleSliderIcon = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const IconId = req.params.IconId;

  //finding the existing user from the database by user_ID
  const existingSliderIcon = await SliderIconModel.findById(IconId).lean();

  if (!existingSliderIcon) {
    return new ErrorHandler(
      "Yugrishi Pooja SliderActivity Doesn't Existing or Found",
      404
    );
  }

  if (existingSliderIcon) {
    existingSliderIcon.icon_image
      ? (existingSliderIcon.icon_image = await getFullS3Url(
          existingSliderIcon?.icon_image
        ))
      : existingSliderIcon?.icon_image;
  }

  res.status(200).json({
    success: true,
    message: "Yugrishi Pooja SliderIcon is Fetched Successfully",
    SliderIconData: existingSliderIcon,
  });
});

//Controller To Update Yugrishi Pooja Icon Slider
const updateSliderIcon = catchAsyncErrors(async (req, res, next) => {
  const IconId = req.params.IconId;
  let { name, title, sequence, active } = req.body;

  // Fetch the existing Category
  const existingSliderIcon = await SliderIconModel.findById(IconId);
  if (!existingSliderIcon) {
    return next(new ErrorHandler("Icon Not Found", 400));
  }

  // Update Category details
  if (name) existingSliderIcon.name = name;
  if (title) existingSliderIcon.title = JSON.parse(title);
  if (sequence) existingSliderIcon.sequence = sequence;
  if (active) existingSliderIcon.active = active;

  if (req.files) {
    const { icon_image } = req.files;
    if (icon_image) {
      existingSliderIcon.icon_image = icon_image[0]?.key;
    }
  }

  //save updated slider activity
  await existingSliderIcon.save();

  res.status(200).json({
    success: true,
    message: "Yugrishi Slider Icon is Updated Successfully",
    existingSliderIcon,
  });
});

// get all slider activity user controller
const getAllSliderActivityListForUser = catchAsyncErrors(
  async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const skip = (page - 1) * limit;
    let query = { active: true, [`${type}.active`]: true };

    const SliderActivityList = await SliderActivityModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ sequence: 1 });

    const totalCount = await SliderActivityModel.countDocuments(query);

    //format response data
    const formattedSliderActivityList = await Promise.all(
      SliderActivityList.map(async (story) => {
        const formattedData = {
          activity_image: story?.activity_image
            ? await getFullS3Url(story?.activity_image)
            : "",
        };

        formattedData.title = story?.title;
        formattedData.name = story?.name;

        return formattedData;
      })
    );

    const paginatedList = formattedSliderActivityList.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      message: "News Slider Activity data fetched successfully",
      featuredStoriesList: paginatedList,
      currentPage: page,
      limit: limit,
      skip: skip,
      totalPage: Math.ceil(totalCount / limit),
      totalFeaturedStories: totalCount,
      data: formattedSliderActivityList || [],
    });
  }
);

// get all slider icon user controller
const getAllSliderIconListForUser = catchAsyncErrors(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 4;
  const selectedLanguage = req.query.selectedLanguage || "en";
  const skip = (page - 1) * limit;
  let query = { active: true, [`${type}.active`]: true };

  const SliderIconList = await SliderIconModel.find(query).sort({
    sequence: 1,
  });

  const totalCount = await SliderIconModel.countDocuments(query);

  //format response data
  const formattedSliderIconList = await Promise.all(
    SliderIconList.map(async (story) => {
      const formattedData = {
        icon_image: await getFullS3Url(story?.icon_image),
      };

      formattedData.title = story?.title;
      formattedData.name = story?.name;

      return formattedData;
    })
  );

  const paginatedList = formattedSliderIconList.slice(skip, skip + limit);

  res.status(200).json({
    success: true,
    message: "News Slider Icon data fetched successfully",
    featuredStoriesList: paginatedList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalIconSlider: totalCount,
    data: formattedSliderIconList || [],
  });
});

//Controller To Update Yugrishi Pooja Activity Slider
const updateSliderActivity = catchAsyncErrors(async (req, res, next) => {
  const ActivityId = req.params.activityId;
  let { name, title, active, sequence } = req.body;

  // Fetch the existing Category
  const existingSliderActivity = await SliderActivityModel.findById(ActivityId);

  if (!existingSliderActivity) {
    return next(new ErrorHandler("Activity Not Found", 400));
  }

  // Update Category details
  if (name) existingSliderActivity.name = name;
  if (title) existingSliderActivity.title = JSON.parse(title);
  if (active) existingSliderActivity.active = active;
  if (sequence) existingSliderActivity.sequence = sequence;

  if (req.files) {
    const { activity_image } = req.files;
    if (activity_image) {
      existingSliderActivity.activity_image = activity_image[0]?.key;
    }
  }

  //save updated slider activity
  await existingSliderActivity.save();

  res.status(200).json({
    success: true,
    message: "Yugrishi Slider Activity is Updated Successfully",
    existingSliderActivity,
  });
});

// Hero Slider
const createHeroSlider = catchAsyncErrors(async (req, res, next) => {
  let { name, title, sequence, active } = req.body;

  let iconImgURL;

  if (req.files) {
    const { banner_image } = req.files;
    if (banner_image) {
      iconImgURL = banner_image[0]?.key;
    }
  }

  const heroSlider = await HeroSlider.create({
    name,
    active,
    sequence,
    banner_image: iconImgURL,
    title: title && JSON.parse(title),
  });
  res.status(201).json({
    success: true,
    message: "Hero Slider is Created Successfuly",
    heroSlider,
  });
});

// GetAllHero Slider
const getAllHeroSlider = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

  const skip = (page - 1) * limit;

  let query = {};

  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query.name = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let heroSlidersData;

  if (req.query.exportData === "true") {
    heroSlidersData = await HeroSlider.find(query);
  } else {
    heroSlidersData = await HeroSlider.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
  }

  const totalCount = await HeroSlider.find(query).countDocuments();

  if (!heroSlidersData) {
    return next(new ErrorHandler("No HeroSliders are Found to Fetched", 400));
  }

  for (let heroSliders of heroSlidersData) {
    if (heroSliders.banner_image) {
      heroSliders.banner_image = await getFullS3Url(heroSliders.banner_image);
    }
  }

  res.status(201).json({
    totalCount,
    heroSlidersData,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    success: true,
    message: "HeroSliders are Fetched Successfuly",
  });
});

// Single Hero Slider

const getSingleHeroSlider = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const heroId = req.params.id;

  const existingHeroSlider = await HeroSlider.findById(heroId);

  if (!existingHeroSlider) {
    return next(new ErrorHandler("No hero found ", 404));
  }

  if (existingHeroSlider) {
    existingHeroSlider.banner_image
      ? (existingHeroSlider.banner_image = await getFullS3Url(
          existingHeroSlider?.banner_image
        ))
      : existingHeroSlider?.banner_image;
  }

  res.status(201).json({
    success: true,
    message: "HeroSlider get successfuly",
    heroSlidersData: existingHeroSlider,
  });
});

const updateHeroSlider = catchAsyncErrors(async (req, res, next) => {
  const storyId = req.params.id;
  let { name, title, sequence, active } = req.body;

  const existingHeroSlider = await HeroSlider.findById(storyId);
  if (!existingHeroSlider) {
    return next(new ErrorHandler("Hero is Not Found", 400));
  }

  // Update other fields only when active is false or normal updates
  if (title) existingHeroSlider.title = JSON.parse(title);
  if (name) existingHeroSlider.name = name;
  if (sequence) existingHeroSlider.sequence = sequence;
  if (active) existingHeroSlider.active = active;

  if (req.files) {
    const { banner_image } = req.files;
    if (banner_image) {
      existingHeroSlider.banner_image = banner_image[0]?.key;
    }
  }

  // Save updated HeroSlider
  await existingHeroSlider.save();

  res.status(200).json({
    success: true,
    message: "Hero Slider is Updated Successfully",
    existingHeroSlider,
  });
});

const getAllHeroSliderListForUser = catchAsyncErrors(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const type = req.query.type || "web";
  const selectedLanguage = req.query.selectedLanguage || "en";
  let query = { active: true };

  const heroSliderList = await HeroSlider.find(query).sort({ sequence: 1 });

  const totalCount = await HeroSlider.countDocuments(query);

  // Format response data
  const formattedHeroList = await Promise.all(
    heroSliderList.map(async (story) => {
      const formattedData = {
        banner_image: await getFullS3Url(story?.banner_image),
      };

      if (type === "web") {
        formattedData.title = story?.title?.[selectedLanguage];
      } else if (type === "app") {
        formattedData.title = story?.title?.[selectedLanguage];
      }

      return formattedData;
    })
  );

  res.status(200).json({
    success: true,
    message: "Hero data fetched successfully",
    totalHeroSlider: totalCount,
    data: formattedHeroList || [],
  });
});

module.exports = {
  createSliderActivity,
  createSliderIcon,
  getAllSliderActivityList,
  getAllSliderIconList,
  getSingleSliderActivity,
  getSingleSliderIcon,
  updateSliderIcon,
  getAllSliderActivityListForUser,
  getAllSliderIconListForUser,
  updateSliderActivity,
  createHeroSlider,
  getAllHeroSlider,
  getSingleHeroSlider,
  updateHeroSlider,
  getAllHeroSliderListForUser,
};
