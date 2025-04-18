const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const PressReleaseModel = require("../../models/news/pressRelease");
const { generateImageUrl } = require("../../utils/configUtils/generateFullURL");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");

const createPressReleaseList = catchAsyncErrors(async (req, res, next) => {
  let {
    title,
    slug,
    sequence,
    metaTitle,
    metaDescription,
    readMore,
    metaKeyword,
    customCode,
    active,
    web,
    app,
  } = req.body;

  let thumbnailImgURL;

  if (req.files) {
    const { thumbnailImage } = req.files;
    if (thumbnailImage) {
      thumbnailImgURL = thumbnailImage[0]?.key;
    }
  }

  let seoImgURL;
  if (req.files) {
    const { seoImage } = req.files;
    if (seoImage) seoImgURL = seoImage[0]?.key;
  }

  const pressReleaseData = await PressReleaseModel.create({
    web: web ? JSON.parse(web) : undefined,
    app: app ? JSON.parse(app) : undefined,
    title,
    slug,
    sequence,
    metaTitle,
    metaDescription,
    readMore,
    metaKeyword,
    customCode,
    seoImage: seoImgURL,
    active,
    thumbnailImage: thumbnailImgURL,
  });

  res.status(200).json({
    success: true,
    message: "press Stories is Created Successfully",
    pressRelease: pressReleaseData,
  });
});

const getAllPressReleaseList = catchAsyncErrors(async (req, res, next) => {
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

  let pressReleaseList;
  if (req.query.exportData === "true") {
    pressReleaseList = await PressReleaseModel.find(query);
  } else {
    pressReleaseList = await PressReleaseModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }

  const totalCount = await PressReleaseModel.find(query).countDocuments();

  if (!pressReleaseList) {
    return next(
      new ErrorHandler("No Jeevan Sanchetna List Are Found To Fetched", 400)
    );
  }

  for (let pressRelease of pressReleaseList) {
    if (pressRelease.thumbnailImage) {
      pressRelease.thumbnailImage = await getFullS3Url(
        pressRelease.thumbnailImage
      );
    }
    if (pressRelease.seoImage) {
      pressRelease.seoImage = await getFullS3Url(pressRelease.seoImage);
    }
  }

  res.status(200).json({
    success: true,
    message: "All press Stories List Fetched Successfully",
    pressReleaseList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalPressReleaseCount: totalCount,
  });
});

const getSinglePressRelease = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const storyId = req.params.storyId;

  const existingPressRelease = await PressReleaseModel.findById(storyId).lean();

  if (!existingPressRelease) {
    return new ErrorHandler(
      "News press stories Doesn't Existing or Found",
      404
    );
  }

  if (existingPressRelease) {
    existingPressRelease.thumbnailImage
      ? (existingPressRelease.thumbnailImage = await getFullS3Url(
          existingPressRelease?.thumbnailImage
        ))
      : existingPressRelease?.thumbnailImage;

    existingPressRelease.seoImage
      ? (existingPressRelease.seoImage = await getFullS3Url(
          existingPressRelease?.seoImage
        ))
      : existingPressRelease?.seoImage;
  }

  res.status(200).json({
    success: true,
    message: "News press stories is Fetched Successfully",
    pressReleaseData: existingPressRelease,
  });
});

const updatePressReleaseList = catchAsyncErrors(async (req, res, next) => {
  const storyId = req.params.storyId;
  let {
    web,
    app,
    title,
    slug,
    sequence,
    metaTitle,
    metaDescription,
    readMore,
    metaKeyword,
    customCode,
    active,
  } = req.body;

  const existingPressRelease = await PressReleaseModel.findById(storyId);
  if (!existingPressRelease) {
    return next(new ErrorHandler("News press stories is Not Found", 400));
  }

  // Update other fields only when active is false or normal updates
  if (title) existingPressRelease.title = title;
  if (slug) existingPressRelease.slug = slug;
  if (sequence) existingPressRelease.sequence = sequence;
  if (metaTitle) existingPressRelease.metaTitle = metaTitle;
  if (metaDescription) existingPressRelease.metaDescription = metaDescription;
  if (readMore) existingPressRelease.readMore = readMore;
  if (metaKeyword) existingPressRelease.metaKeyword = metaKeyword;
  if (customCode) existingPressRelease.customCode = customCode;
  if (active) existingPressRelease.active = active;
  if (web) existingPressRelease.web = JSON.parse(web);
  if (app) existingPressRelease.app = JSON.parse(app);

  if (req.files) {
    const { thumbnailImage, seoImage } = req.files;
    if (thumbnailImage) {
      existingPressRelease.thumbnailImage = thumbnailImage[0]?.key;
    }
    if (seoImage) {
      existingPressRelease.seoImage = seoImage[0]?.key;
    }
  }

  // Save updated PressRelease
  await existingPressRelease.save();

  res.status(200).json({
    success: true,
    message: "News press stories is Updated Successfully",
    existingPressRelease,
  });
});

const getAllPressReleaseListForUser = catchAsyncErrors(
  async (req, res, next) => {
    const type = req.query.type || "web";
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const skip = (page - 1) * limit;
    const query = { active: true, [`${type}.active`]: true };

    const pressReleaseList = await PressReleaseModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ sequence: 1 });

    const totalCount = await PressReleaseModel.countDocuments(query);

    // Format response data
    const formattedPressList = await Promise.all(
      pressReleaseList.map(async (story) => {
        const formattedData = {
          thumbnailImage: story?.thumbnailImage
            ? await getFullS3Url(story?.thumbnailImage)
            : "",
          seoImage: story?.seoImage ? await getFullS3Url(story?.seoImage) : "",
        };

        if (type === "web") {
          formattedData.title = story?.title;
          formattedData.slug = story?.slug;
          formattedData.metaTitle = story?.metaTitle;
          formattedData.metaDescription = story?.metaDescription;
          formattedData.metaKeyword = story?.metaKeyword;
          formattedData.readMore = story?.readMore;
          if (story?.web?.active) {
            formattedData.web = {
              title: story.web.title?.[selectedLanguage] || "",
              description: story.web.description?.[selectedLanguage] || "",
              shortDescription:
                story.web.shortDescription?.[selectedLanguage] || "",
            };
          }
        } else if (type === "app") {
          formattedData.title = story?.title;
          formattedData.slug = story?.slug;
          formattedData.metaTitle = story?.metaTitle;
          formattedData.metaDescription = story?.metaDescription;
          formattedData.metaKeyword = story?.metaKeyword;
          formattedData.readMore = story?.readMore;
          if (story?.app?.active) {
            formattedData.app = {
              title: story.app.title?.[selectedLanguage] || "",
              description: story.app.description?.[selectedLanguage] || "",
              shortDescription:
                story.app.shortDescription?.[selectedLanguage] || "",
            };
          }
        }

        return formattedData;
      })
    );

    const paginatedList = formattedPressList?.slice(skip, skip + limit);

    //VJM Links
    let latestVJMLinks = await PressReleaseModel.find({
      active: true,
      [`${type}.active`]: true,
    })
      .sort({ createdAt: -1 })
      .limit(3);

    if (latestVJMLinks.length > 0) {
      formatedVJMLinks = await Promise.all(
        latestVJMLinks.map(async (latestLinks) => {
          let formattedVJMLinks = { ...latestLinks._doc };

          formattedVJMLinks.thumbnailImage = formattedVJMLinks.thumbnailImage
            ? await getFullS3Url(formattedVJMLinks.thumbnailImage)
            : null;

          formattedVJMLinks.seoImage = formattedVJMLinks.seoImage
            ? await getFullS3Url(formattedVJMLinks.seoImage)
            : null;

          if (type === "web") {
            delete formattedVJMLinks.app;
            formattedVJMLinks.title =
              formattedVJMLinks.web?.title?.[selectedLanguage] || "";
          }

          // Handle app-specific properties
          if (type === "app") {
            delete formattedVJMLinks.web;

            formattedVJMLinks.title =
              formattedVJMLinks.title?.[selectedLanguage] || "";
          }

          return formattedVJMLinks;
        })
      );
    }

    res.status(200).json({
      success: true,
      message: "News press Stories data fetched successfully",
      pressReleaseList: paginatedList || [],
      currentPage: page,
      limit: limit,
      skip: skip,
      totalPage: Math.ceil(totalCount / limit),
      totalRelease: totalCount,
      recentRelease: formattedPressList || [],
      vjmLinks: formatedVJMLinks || [],
    });
  }
);

const getSinglePressReleaseForUserBasedOnSlug = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const StorySlug = req.params.storyId;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const type = req.query.type || "web";

    const existingPressRelease = await PressReleaseModel.findOne({
      slug: StorySlug,
    });

    let formattedData = null;

    if (!existingPressRelease) {
      return next(
        new ErrorHandler("News press Release Doesn't Existing or Found", 404)
      );
    }

    if (type === "web") {
      formattedData = {
        thumbnailImage: existingPressRelease?.thumbnailImage
          ? await getFullS3Url(existingPressRelease?.thumbnailImage)
          : "",
        metaTitle: existingPressRelease?.metaTitle,
        metaDescription: existingPressRelease?.metaDescription,
        customCode: existingPressRelease?.customCode,
        seoImage: existingPressRelease?.seoImage
          ? await getFullS3Url(existingPressRelease?.seoImage)
          : "",
        createdAt: existingPressRelease?.createdAt,
        metaKeyword: existingPressRelease?.metaKeyword,
        title: existingPressRelease?.web?.title?.[selectedLanguage] || "",
        shortDescription:
          existingPressRelease?.web?.shortDescription?.[selectedLanguage] || "",
        description:
          existingPressRelease?.web?.description?.[selectedLanguage] || "",
      };
    } else if (type === "app") {
      formattedData = {
        thumbnailImage: existingPressRelease?.thumbnailImage
          ? await getFullS3Url(existingPressRelease?.thumbnailImage)
          : "",
        metaTitle: existingPressRelease?.metaTitle,
        metaDescription: existingPressRelease?.metaDescription,
        customCode: existingPressRelease?.customCode,
        seoImage: existingPressRelease?.seoImage
          ? await getFullS3Url(existingPressRelease?.seoImage)
          : "",
        createdAt: existingPressRelease?.createdAt,
        metaKeyword: existingPressRelease?.metaKeyword,
        title: existingPressRelease?.app?.title?.[selectedLanguage] || "",
        shortDescription:
          existingPressRelease?.app?.shortDescription?.[selectedLanguage] || "",
        description:
          existingPressRelease?.app?.description?.[selectedLanguage] || "",
      };
    }

    //VJM Links
    let latestVJMLinks = await PressReleaseModel.find({
      active: true,
      [`${type}.active`]: true,
      _id: { $ne: existingPressRelease._id },
    })
      .sort({ createdAt: -1 })
      .limit(3);

      if (latestVJMLinks.length > 0) {
        formatedVJMLinks = await Promise.all(
          latestVJMLinks.map(async (item) => {
            const formatted = {
              slug: item.slug || "", // ✅ Include slug
            };
      
            // Set title based on type and selectedLanguage
            if (type === "web" && item.web?.title?.[selectedLanguage]) {
              formatted.title = item.web.title[selectedLanguage];
            } else if (type === "app" && item.app?.title?.[selectedLanguage]) {
              formatted.title = item.app.title[selectedLanguage];
            } else {
              formatted.title = "";
            }
      
            // Set thumbnailImage URL (if exists)
            formatted.thumbnailImage = item.thumbnailImage
              ? await getFullS3Url(item.thumbnailImage)
              : null;
      
            return formatted;
          })
        );
      }
    res.status(200).json({
      success: true,
      message: "News press Release is Fetched Successfully",
      pressReleaseData: formattedData || {},
      vjmLinks: formatedVJMLinks || [],
    });
  }
);

module.exports = {
  createPressReleaseList,
  getAllPressReleaseList,
  getSinglePressRelease,
  updatePressReleaseList,
  getAllPressReleaseListForUser,
  getSinglePressReleaseForUserBasedOnSlug,
};
