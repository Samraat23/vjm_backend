const { cleanS3Path } = require("@utils/configUtils/cleanPathURL");
const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const FeaturedStoriesModel = require("@models/news/featuredStories");
const PressReleaseModel = require("@models/news/pressRelease");
const { generateImageUrl } = require("@utils/configUtils/generateFullURL");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");

const createFeaturedStoriesList = catchAsyncErrors(async (req, res, next) => {
  let {
    title,
    slug,
    sequence,
    metaTitle,
    metaDescription,
    contentItems,
    readMore,
    media,
    interview,
    collabrativeProgram,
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

  const featuredStoriesData = await FeaturedStoriesModel.create({
    web: web ? JSON.parse(web) : undefined,
    app: app ? JSON.parse(app) : undefined,
    contentItems: contentItems ? JSON.parse(contentItems) : undefined,
    title,
    sequence,
    metaTitle,
    slug,
    metaDescription,
    readMore,
    media,
    interview,
    collabrativeProgram,
    metaKeyword,
    customCode,
    seoImage: seoImgURL,
    active,
    thumbnailImage: thumbnailImgURL,
  });

  res.status(200).json({
    success: true,
    message: "Featured Stories is Created Successfully",
    featuredStories: featuredStoriesData,
  });
});

const getAllFeaturedStoriesList = catchAsyncErrors(async (req, res, next) => {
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

  let featuredStoriesList;
  if (req.query.exportData === "true") {
    featuredStoriesList = await FeaturedStoriesModel.find(query);
  } else {
    featuredStoriesList = await FeaturedStoriesModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }

  const totalCount = await FeaturedStoriesModel.find(query).countDocuments();

  if (!featuredStoriesList) {
    return next(
      new ErrorHandler("No Jeevan Sanchetna List Are Found To Fetched", 400)
    );
  }

  for (let featuredStories of featuredStoriesList) {
    if (featuredStories.thumbnailImage) {
      featuredStories.thumbnailImage = await getFullS3Url(
        featuredStories.thumbnailImage
      );
    }
    if (featuredStories.seoImage) {
      featuredStories.seoImage = await getFullS3Url(featuredStories.seoImage);
    }
  }

  res.status(200).json({
    success: true,
    message: "All Featured Stories List Fetched Successfully",
    featuredStoriesList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalFeaturedStoriesCount: totalCount,
  });
});

const getSingleFeaturedStories = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const storyId = req.params.storyId;

  const existingFeaturedStories = await FeaturedStoriesModel.findById(
    storyId
  ).lean();

  if (!existingFeaturedStories) {
    return new ErrorHandler(
      "News featured stories Doesn't Existing or Found",
      404
    );
  }

  if (existingFeaturedStories) {
    existingFeaturedStories.thumbnailImage
      ? (existingFeaturedStories.thumbnailImage = await getFullS3Url(
          existingFeaturedStories?.thumbnailImage
        ))
      : existingFeaturedStories?.thumbnailImage;

    existingFeaturedStories.seoImage
      ? (existingFeaturedStories.seoImage = await getFullS3Url(
          existingFeaturedStories?.seoImage
        ))
      : existingFeaturedStories?.seoImage;
  }

  if (
    Array.isArray(existingFeaturedStories?.contentItems) &&
    existingFeaturedStories?.contentItems.length > 0
  ) {
    existingFeaturedStories.contentItems = await Promise.all(
      existingFeaturedStories?.contentItems?.map(async (item) => {
        if (item && item.type && item.value) {
          if (item.type === "image") {
            return {
              type: item.type,
              value: await getFullS3Url(item.value),
            };
          } else if (item.type === "video") {
            return {
              type: item.type,
              value: item.value,
            };
          }
        }
        return item;
      })
    );
  }

  res.status(200).json({
    success: true,
    message: "News featured stories is Fetched Successfully",
    featuredStoriesData: existingFeaturedStories,
  });
});

const updateFeaturedStoriesList = catchAsyncErrors(async (req, res, next) => {
  const storyId = req.params.storyId;
  let {
    web,
    app,
    title,
    slug,
    sequence,
    metaTitle,
    metaDescription,
    contentItems,
    readMore,
    media,
    interview,
    collabrativeProgram,
    customCode,
    metaKeyword,
    active,
  } = req.body;

  if (typeof contentItems === "string") {
    contentItems = JSON.parse(contentItems);
  }

  if (Array.isArray(contentItems) && contentItems?.length > 0) {
    contentItems = contentItems?.map((item) => {
      if (item?.type === "image") {
        return {
          ...item,
          value: cleanS3Path(item?.value),
        };
      }
      return item;
    });
  }

  const existingFeaturedStories = await FeaturedStoriesModel.findById(storyId);
  if (!existingFeaturedStories) {
    return next(new ErrorHandler("News featured stories is Not Found", 400));
  }

  // Update other fields only when active is false or normal updates
  if (title) existingFeaturedStories.title = title;
  if (slug) existingFeaturedStories.slug = slug;
  if (sequence) existingFeaturedStories.sequence = sequence;
  if (metaTitle) existingFeaturedStories.metaTitle = metaTitle;
  if (metaDescription)
    existingFeaturedStories.metaDescription = metaDescription;
  if (contentItems) existingFeaturedStories.contentItems = contentItems;
  if (readMore) existingFeaturedStories.readMore = readMore;
  if(media) existingFeaturedStories.media = media;
  if(interview) existingFeaturedStories.interview = interview;
  if(collabrativeProgram) existingFeaturedStories.collabrativeProgram = collabrativeProgram;
  if (metaKeyword) existingFeaturedStories.metaKeyword = metaKeyword;
  if (customCode) existingFeaturedStories.customCode = customCode;
  if (active) existingFeaturedStories.active = active;
  if (web) existingFeaturedStories.web = JSON.parse(web);
  if (app) existingFeaturedStories.app = JSON.parse(app);

  if (req.files) {
    const { thumbnailImage, seoImage } = req.files;
    if (thumbnailImage) {
      existingFeaturedStories.thumbnailImage = thumbnailImage[0]?.key;
    }
    if (seoImage) {
      existingFeaturedStories.seoImage = seoImage[0]?.key;
    }
  }

  // Save updated FeaturedStories
  await existingFeaturedStories.save();

  res.status(200).json({
    success: true,
    message: "News featured stories is Updated Successfully",
    existingFeaturedStories,
  });
});

// const getAllFeaturedStoriesListForUser = catchAsyncErrors(async (req, res, next) => {

//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 4;
//     const type = req.query.type || "web";
//     const selectedLanguage = req.query.selectedLanguage || "en";
//     const skip = (page - 1) * limit;
//     let query = { active: true, [`${type}.active`]: true };

//     const featuredStoriesList = await FeaturedStoriesModel.find(query).limit(limit)
//         .skip(skip).sort({ sequence: 1 });
// console.log('GET API DATA');
// console.log(featuredStoriesList);
//     const totalCount = await FeaturedStoriesModel.countDocuments(query);

//     // Format response data

//     const formattedStoriesList = await Promise.all(featuredStoriesList.map(async (story) => {

//         const formattedData = {
//             thumbnailImage: story?.thumbnailImage ? await getFullS3Url(story.thumbnailImage) : '',
//         };

//         if (type === "web") {
//             formattedData.title = story?.title;
//             formattedData.slug = story?.slug;
//             formattedData.metaTitle = story?.metaTitle;
//             formattedData.metaDescription = story?.metaDescription;
//             formattedData.metaKeyword = story?.metaKeyword;
//             formattedData.readMore = story?.readMore;
//             if (story?.web?.active) {
//                 formattedData.web = {
//                     title: story.web.title?.[selectedLanguage] || "",
//                     description: story.web.description?.[selectedLanguage] || "",
//                     shortDescription: story?.web?.shortDescription?.[selectedLanguage] || "",
//                 };
//             }
//         } else if (type === "app") {
//             formattedData.name = story?.name;
//             formattedData.mrp = story?.mrp;
//             formattedData.selling_price = story?.selling_price;
//             if (story?.app?.active) {
//                 formattedData.app = {
//                     title: story.app.title?.[selectedLanguage] || "",
//                     description: story.app.description?.[selectedLanguage] || "",
//                     shortDescription: story.app.shortDescription?.[selectedLanguage] || "",
//                 };
//             }
//         }

//         return formattedData;
//     }));

//     const paginatedList = formattedStoriesList.slice(skip, skip + limit);

//     res.status(200).json({
//         success: true,
//         message: "News Featured Stories data fetched successfully",
//         featuredStoriesList: paginatedList,
//         currentPage: page,
//         limit: limit,
//         skip: skip,
//         totalPage: Math.ceil(totalCount / limit),
//         totalFeaturedStories: totalCount,
//         data: formattedStoriesList || [],
//     });
// });

const getAllFeaturedStoriesListForUser = catchAsyncErrors(
  async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;
    const type = req.query.type || "web";
    const selectedLanguage = req.query.selectedLanguage || "en";
    const skip = (page - 1) * limit;
    let query = { active: true, [`${type}.active`]: true };

    const featuredStoriesList = await FeaturedStoriesModel.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ sequence: 1 });

    const totalCount = await FeaturedStoriesModel.countDocuments(query);

    const formattedStoriesList = await Promise.all(
      featuredStoriesList.map(async (story) => {
        const formattedData = {
          thumbnailImage: story?.thumbnailImage
            ? await getFullS3Url(story.thumbnailImage)
            : "",
          seoImage: story?.seoImage ? await getFullS3Url(story.seoImage) : "",
          contentItems: story.contentItems || [],
        };

        if (
          Array.isArray(formattedData.contentItems) &&
          formattedData.contentItems.length > 0
        ) {
          formattedData.contentItems = await Promise.all(
            formattedData.contentItems.map(async (item) => {
              if (
                item &&
                item.type &&
                (item.type === "image" || item.type === "video") &&
                item.value
              ) {
                return {
                  type: item.type,
                  value:
                    item.type === "image"
                      ? await getFullS3Url(item.value)
                      : item.value,
                };
              }
              return item;
            })
          );
        }

        if (type === "web") {
          formattedData.title = story?.title;
          formattedData.slug = story?.slug;
          formattedData.metaTitle = story?.metaTitle;
          formattedData.metaDescription = story?.metaDescription;
          formattedData.metaKeyword = story?.metaKeyword;
          formattedData.readMore = story?.readMore;
          formattedData.media = story?.media;
          formattedData.interview = story?.interview;
          formattedData.collabrativeProgram = story?.collabrativeProgram;
          if (story?.web?.active) {
            formattedData.web = {
              title: story.web.title?.[selectedLanguage] || "",
              description: story.web.description?.[selectedLanguage] || "",
              shortDescription:
                story?.web?.shortDescription?.[selectedLanguage] || "",
            };
          }
        } else if (type === "app") {
          formattedData.title = story?.title;
          formattedData.slug = story?.slug;
          formattedData.metaTitle = story?.metaTitle;
          formattedData.metaDescription = story?.metaDescription;
          formattedData.metaKeyword = story?.metaKeyword;
          formattedData.readMore = story?.readMore;
          formattedData.media = story?.media;
          formattedData.interview = story?.interview;
          formattedData.collabrativeProgram = story?.collabrativeProgram;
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

    res.status(200).json({
      success: true,
      message: "News Featured Stories data fetched successfully",
      featuredStoriesList: formattedStoriesList,
      currentPage: page,
      limit: limit,
      skip: skip,
      totalPage: Math.ceil(totalCount / limit),
      totalFeaturedStories: totalCount,
      data: formattedStoriesList || [],
    });
  }
);


const getSingleFeaturedStoriesForUserBasedOnSlug = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const StorySlug = req.params.storyId;
    const selectedLanguage = req.query.selectedLanguage || "en";
    const type = req.query.type || "web";
    const nextSlug = req.query.nextSlug;
    const prevSlug = req.query.prevSlug;
    let formatedVJMLinks = [];

    // If nextSlug or prevSlug is provided, use that instead of storyId
    const targetSlug = nextSlug || prevSlug || StorySlug;

    const existingFeaturedStories = await FeaturedStoriesModel.findOne({
      slug: targetSlug,
    });

    let formattedData = null;

    if (!existingFeaturedStories) {
      return next(
        new ErrorHandler("News featured stories Doesn't Existing or Found", 404)
      );
    }

    // Find previous and next stories based on creation date
    const previousStory = await FeaturedStoriesModel.findOne({
      active: true,
      [`${type}.active`]: true,
      createdAt: { $lt: existingFeaturedStories.createdAt }
    })
    .sort({ createdAt: -1 }) // Sort in descending order to get the most recent previous story
    .select('slug thumbnailImage createdAt web app');

    const nextStory = await FeaturedStoriesModel.findOne({
      active: true,
      [`${type}.active`]: true,
      createdAt: { $gt: existingFeaturedStories.createdAt }
    })
    .sort({ createdAt: 1 }) // Sort in ascending order to get the oldest next story
    .select('slug thumbnailImage createdAt web app');

    // Format previous and next story data
    let prevStoryData = null;
    let nextStoryData = null;

    if (previousStory) {
      prevStoryData = {
        slug: previousStory.slug,
        thumbnailImage: previousStory.thumbnailImage 
          ? await getFullS3Url(previousStory.thumbnailImage) 
          : "",
        title: type === "web" 
          ? previousStory.web?.title?.[selectedLanguage] || ""
          : previousStory.app?.title?.[selectedLanguage] || ""
      };
    }

    if (nextStory) {
      nextStoryData = {
        slug: nextStory.slug,
        thumbnailImage: nextStory.thumbnailImage 
          ? await getFullS3Url(nextStory.thumbnailImage) 
          : "",
        title: type === "web" 
          ? nextStory.web?.title?.[selectedLanguage] || ""
          : nextStory.app?.title?.[selectedLanguage] || ""
      };
    }

    if (
      Array.isArray(existingFeaturedStories?.contentItems) &&
      existingFeaturedStories?.contentItems.length > 0
    ) {
      existingFeaturedStories.contentItems = await Promise.all(
        existingFeaturedStories?.contentItems?.map(async (item) => {
          if (item && item.type && item.value) {
            if (item.type === "image") {
              return {
                type: item.type,
                value: await getFullS3Url(item.value),
              };
            } else if (item.type === "video") {
              return {
                type: item.type,
                value: item.value,
              };
            }
          }
          return item;
        })
      );
    }

    if (type === "web") {
      formattedData = {
        thumbnailImage: existingFeaturedStories?.thumbnailImage
          ? await getFullS3Url(existingFeaturedStories?.thumbnailImage)
          : "",
        metaTitle: existingFeaturedStories?.metaTitle,
        metaDescription: existingFeaturedStories?.metaDescription,
        customCode: existingFeaturedStories?.customCode,
        seoImage: existingFeaturedStories?.seoImage
          ? await getFullS3Url(existingFeaturedStories?.seoImage)
          : "",
        createdAt: existingFeaturedStories?.createdAt,
        metaKeyword: existingFeaturedStories?.metaKeyword,
        title: existingFeaturedStories?.web?.title?.[selectedLanguage] || "",
        shortDescription:
          existingFeaturedStories?.web?.shortDescription?.[selectedLanguage] ||
          "",
        description:
          existingFeaturedStories?.web?.description?.[selectedLanguage] || "",
        contentItems: existingFeaturedStories?.contentItems || [],
      };
    } else if (type === "app") {
      formattedData = {
        thumbnailImage: existingFeaturedStories?.thumbnailImage
          ? await getFullS3Url(existingFeaturedStories?.thumbnailImage)
          : "",
        metaTitle: existingFeaturedStories?.metaTitle,
        metaDescription: existingFeaturedStories?.metaDescription,
        customCode: existingFeaturedStories?.customCode,
        seoImage: existingFeaturedStories?.seoImage
          ? await getFullS3Url(existingFeaturedStories?.seoImage)
          : "",
        createdAt: existingFeaturedStories?.createdAt,
        metaKeyword: existingFeaturedStories?.metaKeyword,
        title: existingFeaturedStories?.app?.title?.[selectedLanguage] || "",
        shortDescription:
          existingFeaturedStories?.app?.shortDescription?.[selectedLanguage] ||
          "",
        description:
          existingFeaturedStories?.app?.description?.[selectedLanguage] || "",
        contentItems: existingFeaturedStories?.contentItems || [],
      };
    }

    let latestVJMLinks = await FeaturedStoriesModel.find({
      active: true,
      [`${type}.active`]: true,
      _id: { $ne: existingFeaturedStories._id },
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
      message: "News featured stories is Fetched Successfully",
      featuredStoriesData: formattedData || {},
      vjmLinks: formatedVJMLinks || [],
      previousStory: prevStoryData,
      nextStory: nextStoryData
    });
  }
);

// features stories and press realease combined list
const getCombinedFeaturedAndPressContent = catchAsyncErrors(
  async (req, res, next) => {
    const type = req.query.type || "web";
    const selectedLanguage = req.query.selectedLanguage || "en";
    const limit = parseInt(req.query.limit) || 5;

    // set up query filter
    const queryFilter = {
      active: true,
      [`${type}.active`]: true,
    };

    // fetch featured stories data
    const featuredStoriesList = await FeaturedStoriesModel.find(queryFilter)
      .limit(limit)
      .sort({ sequence: 1 });

    // fetch press release data
    const pressReleaseList = await PressReleaseModel.find(queryFilter)
      .limit(limit)
      .sort({ createdAt: -1 });

    // process featured stories data
    const formattedStoriesList = await Promise.all(
      featuredStoriesList.map(async (story) => {
        const formattedData = {
          id: story._id,
          pageType: "featured-stories",
          slug: story?.slug,
          createdAt: story?.createdAt,
          updatedAt: story?.updatedAt,
          thumbnailImage: story?.thumbnailImage
            ? await getFullS3Url(story.thumbnailImage)
            : "",
          seoImage: story?.seoImage ? await getFullS3Url(story.seoImage) : "",
        };

        if (type === "web") {
          formattedData.title = story?.title;
          formattedData.metaTitle = story?.metaTitle;
          formattedData.metaDescription = story?.metaDescription;
          formattedData.readmore = story?.readMore;
          formattedData.media = story?.media;
          formattedData.interview = story?.interview;
          formattedData.collabrativeProgram = story?.collabrativeProgram;

          if (story?.web?.active) {
            formattedData.content = {
              title: story.web.title?.[selectedLanguage] || "",
              description: story.web.description?.[selectedLanguage] || "",
              shortDescription:
                story?.web?.shortDescription?.[selectedLanguage] || "",
            };
          }
        } else if (type === "app") {
          if (story?.app?.active) {
            formattedData.content = {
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

    // process press release data
    const formattedPressReleaseList = await Promise.all(
      pressReleaseList.map(async (pressRelease) => {
        const formattedData = {
          id: pressRelease._id,
          pageType: "press-release",
          slug: pressRelease?.slug,
          createdAt: pressRelease?.createdAt,
          updatedAt: pressRelease?.updatedAt,
          thumbnailImage: pressRelease?.thumbnailImage
            ? await getFullS3Url(pressRelease.thumbnailImage)
            : "",
          seoImage: pressRelease?.seoImage
            ? await getFullS3Url(pressRelease.seoImage)
            : "",
        };

        if (type === "web") {
          formattedData.title = pressRelease?.title;
          formattedData.metaTitle = pressRelease?.metaTitle;
          formattedData.metaDescription = pressRelease?.metaDescription;

          if (type === "web") {
            formattedData.title = pressRelease?.title;
            formattedData.metaTitle = pressRelease?.metaTitle;
            formattedData.metaDescription = pressRelease?.metaDescription;

            if (pressRelease?.web?.active) {
              formattedData.content = {
                title: pressRelease.web.title?.[selectedLanguage] || "",
                description:
                  pressRelease.web.description?.[selectedLanguage] || "",
                shortDescription:
                  pressRelease?.web?.shortDescription?.[selectedLanguage] || "",
              };
            }
          } else if (type === "app") {
            if (pressRelease?.app?.active) {
              formattedData.content = {
                title: pressRelease.app.title?.[selectedLanguage] || "",
                description:
                  pressRelease.app.description?.[selectedLanguage] || "",
                shortDescription:
                  pressRelease.app.shortDescription?.[selectedLanguage] || "",
              };
            }
          }
          return formattedData;
        }
      })
    );

    // count total items of each type
    const totalFeaturedStories = await FeaturedStoriesModel.countDocuments(
      queryFilter
    );
    const totalPressRelease = await PressReleaseModel.countDocuments(
      queryFilter
    );

    // combine the content
    let combinedContent = [];

    // Match and combine based on type
    if (type === "web" || type === "app") {
      combinedContent = [
        ...formattedStoriesList,
        ...formattedPressReleaseList,
      ].sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }

    // Return the response
    res.status(200).json({
      success: true,
      message:
        "Combined Featured Stories and Press Release data fetched successfully",
      data: {
        combinedContent,
        featuredStoriesCount: formattedStoriesList.length,
        pressReleaseCount: formattedPressReleaseList.length,
        totalFeaturedStories,
        totalPressRelease,
        type,
        selectedLanguage,
      },
    });
  }
);

// Next and prev api
const splitFeaturedStories = catchAsyncErrors(async(req, res,next)=> {
  
})

module.exports = {
  createFeaturedStoriesList,
  getAllFeaturedStoriesList,
  getSingleFeaturedStories,
  updateFeaturedStoriesList,
  getAllFeaturedStoriesListForUser,
  getSingleFeaturedStoriesForUserBasedOnSlug,
  getCombinedFeaturedAndPressContent,
};
