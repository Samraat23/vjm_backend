const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const WisdomCategory = require("../../models/wisdom/wisdomCategory");
const WisdomList = require("../../models/wisdom/wisdomList");
const WisdomPodcastAlbumList = require("../../models/wisdom/wisdomPodcastAlbum");
const ErrorHandler = require("../../utils/errorHandler");

// Wisdom List API's
exports.createWisdomList = catchAsyncErrors(async (req, res, next) => {
  let {
    title,
    shortDescription,
    slug,
    sequence,
    tags,
    categories,
    prefered_language,
    content_type,
    google_speech,
    general_prayer_content_type,
    general_prayer_content,
    jaago_content,
    metaTitle,
    metaKeywords,
    metaDescription,
    web,
    app,
    prefered_content_type,
  } = req.body;

  console.log("The Categories Value is:", categories);

  let bannerImgURL;
  let thumbnailImgURL;
  if (req.files) {
    const { logo_image, banner_image, thumbnail_image } = req.files;

    if (logo_image) {
      logoImgURL = `/images/${logo_image[0]?.filename}`;
    }
    if (banner_image) {
      bannerImgURL = `/images/${banner_image[0]?.filename}`;
    }
    if (thumbnail_image) {
      thumbnailImgURL = `/images/${thumbnail_image[0]?.filename}`;
    }
  }

  if (categories !== undefined) {
    if (categories) {
      categories = categories?.split(",").filter(Boolean);
    } else {
      categories = [];
    }
  }

  if (tags !== undefined) {
    if (tags) {
      tags = tags?.split(",").filter(Boolean);
    } else {
      tags = [];
    }
  }

  console.log("The Categories value after is:", categories, tags);

  const existingWisdomList = await WisdomList.findOne({
    title: title,
    slug: slug,
  });
  if (existingWisdomList) {
    return next(
      new ErrorHandler(
        "Wisdom List is Already Exists with Provided Title or Slug"
      )
    );
  }

  const wisdomList = await WisdomList.create({
    title: title,
    shortDescription: shortDescription,
    slug: slug,
    tags: tags,
    categories: categories,
    prefered_language: prefered_language,
    content_type: content_type,
    google_speech: google_speech,
    prefered_content_type: prefered_content_type,
    general_prayer_content_type:
      general_prayer_content_type && JSON.parse(general_prayer_content_type),
    general_prayer_content:
      general_prayer_content && JSON.parse(general_prayer_content),
    jaago_content: jaago_content,
    metaTitle: metaTitle,
    metaDescription: metaDescription,
    metaKeywords: metaKeywords,
    web: web && JSON.parse(web),
    app: app && JSON.parse(app),
    banner_image: bannerImgURL,
    thumbnail_image: thumbnailImgURL,
    sequence: sequence,
  });

  res.status(200).json({
    success: true,
    wisdomList,
    message: "Wisdom List is Created Successfully",
  });
});

// Controller To Get Wisdom List
exports.getWisdomList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  console.log("The req.query value is:", req.query);
  const skip = (page - 1) * limit;
  let sortvalue = { _id: -1 };
  let query = {};

  if (req.query.categoryId) {
    query.categories = req.query.categoryId;
  }

  if (req.query.prefered_language) {
    query.prefered_language = req.query.language;
  }

  // if (req.query.contentType) {
  //   query.contentType = req.query.contentType;
  // }

  if (req.query.text) {
    query.title = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.sort === "sequence") {
    sortvalue = { sequence: 1 };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }


  let wisdomList;
  if (req.query.exportData === "true") {
    wisdomList = await WisdomList.find(query);
  } else {
    console.log("The Query value is:", query);
    wisdomList = await WisdomList.find(query)
      .limit(limit)
      .skip(skip)
      .sort(sortvalue);
    // console.log("The Wisdom List value is:", wisdomList);
  }
  const totalCount = await WisdomList.find(query).countDocuments();

  if (!wisdomList) {
    return next(new ErrorHandler("No Wisdom List are Found to Fetched", 400));
  }

  for (let wisdomData of wisdomList) {
    console.log(
      "The wisdomData content Type value is:",
      wisdomData.content_type
    );

    if (
      wisdomData?.content_type === "general" ||
      wisdomData?.content_type === "prayer"
    ) {
      const types = wisdomData?.general_prayer_content_type;

      if (types.article) {
        wisdomData.general_prayer_content.article.banner_image = `${url}public${wisdomData.general_prayer_content.article.banner_image}`;
        wisdomData.general_prayer_content.article.thumbnail_image = `${url}public${wisdomData.general_prayer_content.article.thumbnail_image}`;
      }
      if (types.audio) {
        wisdomData.general_prayer_content.audio.banner_image = `${url}public${wisdomData.general_prayer_content.audio.banner_image}`;
        wisdomData.general_prayer_content.audio.thumbnail_image = `${url}public${wisdomData.general_prayer_content.audio.thumbnail_image}`;
        wisdomData.general_prayer_content.audio.audiofile = `${url}public${wisdomData.general_prayer_content.audio.audiofile}`;
      }
      if (types.video) {
        wisdomData.general_prayer_content.video.banner_image = `${url}public${wisdomData.general_prayer_content.video.banner_image}`;
        wisdomData.general_prayer_content.video.thumbnail_image = `${url}public${wisdomData.general_prayer_content.video.thumbnail_image}`;
      }
    }

    if (wisdomData?.content_type === "jaago") {
      wisdomData.jaago_content.banner_image = `${url}public${wisdomData.jaago_content.banner_image}`;
      wisdomData.jaago_content.thumbnail_image = `${url}public${wisdomData.jaago_content.thumbnail_image}`;
    }

    if (wisdomData?.banner_image) {
      wisdomData.banner_image = `${url}public${wisdomData.banner_image}`;
    }
    if (wisdomData?.thumbnail_image) {
      wisdomData.thumbnail_image = `${url}public${wisdomData.thumbnail_image}`;
    }
  }

  res.status(200).json({
    success: true,
    message: "All Wisdom List is Fetched Successfully",
    wisdomList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalWisdomList: totalCount,
  });
});

// Controller To Get the SingleWisdom List
exports.getSingleWisdomList = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const listId = req.params.listId;

  const existingWisdomList = await WisdomList.findById(listId)
    .populate({
      path: "categories",
    })
    .populate({
      path: "tags",
    })
    .lean();

  if (!existingWisdomList) {
    return new ErrorHandler("Wisdom List Doesn't Existing or Found", 404);
  }

  if (existingWisdomList) {
    existingWisdomList.banner_image
      ? (existingWisdomList.banner_image = `${url}/public${existingWisdomList?.banner_image}`)
      : existingWisdomList?.banner_image;
    existingWisdomList.thumbnail_image
      ? (existingWisdomList.thumbnail_image = `${url}/public${existingWisdomList?.thumbnail_image}`)
      : existingWisdomList?.thumbnail_image;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom List is Fetched Successfully",
    listData: existingWisdomList,
  });
});

//Controller To Update Wisdom List
exports.updateWisdomList = catchAsyncErrors(async (req, res, next) => {
  const listId = req.params.listId;
  let {
    title,
    shortDescription,
    slug,
    sequence,
    active,
    tags,
    categories,
    prefered_language,
    content_type,
    google_speech,
    prefered_content_type,
    general_prayer_content_type,
    general_prayer_content,
    jaago_content,
    metaTitle,
    metaKeywords,
    metaDescription,
    web,
    app,
  } = req.body;
  console.log("The active Value is:", active);

  // Fetch the existing WisdomList
  const existingWisdomList = await WisdomList.findById(listId);
  if (!existingWisdomList) {
    return next(new ErrorHandler("List Not Found", 400));
  }

  if (categories !== undefined) {
    if (categories) {
      categories = categories?.split(",").filter(Boolean);
    } else {
      categories = [];
    }
  }

  if (tags !== undefined) {
    if (tags) {
      tags = tags?.split(",").filter(Boolean);
    } else {
      tags = [];
    }
  }

  // Update List details
  if (title) existingWisdomList.title = title;
  if (shortDescription) existingWisdomList.shortDescription = shortDescription;
  if (active !== null && active !== undefined)
    existingWisdomList.active = active;
  if (tags) existingWisdomList.tags = tags;
  if (categories) existingWisdomList.categories = categories;
  if (slug) existingWisdomList.slug = slug;
  if (prefered_language)
    existingWisdomList.prefered_language = prefered_language;
  if (prefered_content_type) {
    existingWisdomList.prefered_content_type = prefered_content_type;
  }
  if (content_type) existingWisdomList.content_type = content_type;
  if (general_prayer_content_type)
    existingWisdomList.general_prayer_content_type = JSON.parse(
      general_prayer_content_type
    );
  if (google_speech) existingWisdomList.google_speech = google_speech;
  if (general_prayer_content)
    existingWisdomList.general_prayer_content = JSON.parse(
      general_prayer_content
    );
  if (jaago_content)
    existingWisdomList.jaago_content = JSON.parse(jaago_content);
  if (metaTitle) existingWisdomList.metaTitle = metaTitle;
  if (metaDescription) existingWisdomList.metaDescription = metaDescription;
  if (metaKeywords) existingWisdomList.metaKeywords = metaKeywords;
  if (sequence) existingWisdomList.sequence = sequence;
  if (web) existingWisdomList.web = JSON.parse(web);
  if (app) existingWisdomList.app = JSON.parse(app);

  if (req.files) {
    const { thumbnail_image, banner_image, logo_image } = req.files;
    if (thumbnail_image) {
      existingWisdomList.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
    }
    if (banner_image) {
      existingWisdomList.banner_image = `/images/${banner_image[0]?.filename}`;
    }
    if (logo_image) {
      existingWisdomList.logo_image = `/images/${logo_image[0]?.filename}`;
    }
  }

  await existingWisdomList.save();

  res.status(200).json({
    success: true,
    message: "Wisdom List is Updated Successfully",
    existingWisdomList,
  });
});

// Controller to Get the All WisdomList and PodcastAlbum for the User End
// exports.getAllWisdomPodcastAlbumList = catchAsyncErrors(async (req, res, next) => {
//   const url = process.env.SERVER_URL;
//   const page = parseInt(req.query.page) || 1;
//   const limit = parseInt(req.query.limit) || 8;
//   const skip = (page - 1) * limit;

//   let query = {
//     active: 'true'
//   };

//   if (req.query.categoryId) {
//     query.categories = req.query.categoryId;
//   }

//   if (req.query.language) {
//     query.prefered_language = req.query.language;
//   }

//   // Content Type Filters
//   if (req.query.contentType) {
//     const contentType = req.query.contentType.toLowerCase();
//     if (["article", "audio", "video"].includes(contentType)) {
//       query.$or = [
//         { content_type: "general", [`general_prayer_content_type.${contentType}`]: true },
//         { content_type: "prayer", [`general_prayer_content_type.${contentType}`]: true },
//       ];
//     } else if (["jaago", "quotes"].includes(contentType)) {
//       query.content_type = contentType;
//     } else if (contentType === "podcast") {
//       query.content_type = undefined;
//     }
//   }

//   if (req.query.text) {
//     query.title = { $regex: req.query.text, $options: "i" };
//   }

//   let sortvalue = { sequence: 1 }
//   if (req.query.sort === "atoz") {
//     sortvalue = { title: 1 }
//   } else if (req.query.sort === "ztoa") {
//     sortvalue = { title: -1 }
//   } else if (req.query.sort === "newest") {
//     sortvalue = { createdAt: -1 }
//   } else if (req.query.sort === "oldest") {
//     sortvalue = { createdAt: 1 }
//   }

//   console.log("The Final Query value is:", query);

//   // Fetch data from the databases
//   const wisdomList = await WisdomList.find(query).sort(sortvalue).populate({ path: "categories", select: "active name" }).populate({ path: "tags", select: "name slug active" });
//   const podcastAlbumList = await WisdomPodcastAlbumList.find(query).sort(sortvalue).populate({ path: "categories", select: "active name" }).populate({ path: "tags", select: "name slug active" });

//   // Validate the Each Category and Tags Status is True For Wisdom
//   const filteredWisdomList = wisdomList.filter((wisdomData) => {
//     const areAllCategoriesActive = wisdomData.categories.every((cat) => cat.active);
//     const areAllTagsActive = wisdomData.tags.every((tag) => tag.active);
//     return areAllCategoriesActive && areAllTagsActive;
//   });

//   // Adding URL to the Wisdom List Resources
//   for (let wisdomData of filteredWisdomList) {
//     if (
//       wisdomData?.content_type === "general" ||
//       wisdomData?.content_type === "prayer"
//     ) {
//       const types = wisdomData?.general_prayer_content_type;

//       if (types.article) {
//         wisdomData.general_prayer_content.article.banner_image = `${url}public${wisdomData.general_prayer_content.article.banner_image}`;
//         wisdomData.general_prayer_content.article.thumbnail_image = `${url}public${wisdomData.general_prayer_content.article.thumbnail_image}`;
//       }
//       if (types.audio) {
//         wisdomData.general_prayer_content.audio.banner_image = `${url}public${wisdomData.general_prayer_content.audio.banner_image}`;
//         wisdomData.general_prayer_content.audio.thumbnail_image = `${url}public${wisdomData.general_prayer_content.audio.thumbnail_image}`;
//         wisdomData.general_prayer_content.audio.audiofile = `${url}public${wisdomData.general_prayer_content.audio.audiofile}`;
//       }
//       if (types.video) {
//         wisdomData.general_prayer_content.video.banner_image = `${url}public${wisdomData.general_prayer_content.video.banner_image}`;
//         wisdomData.general_prayer_content.video.thumbnail_image = `${url}public${wisdomData.general_prayer_content.video.thumbnail_image}`;
//       }
//     }

//     if (wisdomData?.content_type === "jaago") {
//       wisdomData.jaago_content.banner_image = `${url}public${wisdomData.jaago_content.banner_image}`;
//       wisdomData.jaago_content.thumbnail_image = `${url}public${wisdomData.jaago_content.thumbnail_image}`;
//     }

//     if (wisdomData?.banner_image) {
//       wisdomData.banner_image = `${url}public${wisdomData.banner_image}`;
//     }
//     if (wisdomData?.thumbnail_image) {
//       wisdomData.thumbnail_image = `${url}public${wisdomData.thumbnail_image}`;
//     }
//   }

//   const filteredPodcastAlbumList = podcastAlbumList.filter((podcastAlbum) => {
//     const areAllCategoriesActive = podcastAlbum.categories.every((cat) => cat.active);
//     const areAllTagsActive = podcastAlbum.tags.every((tag) => tag.active);
//     return areAllCategoriesActive && areAllTagsActive;
//   });

//   // Adding URL to the Podcast Album Resourses
//   for (let podcastAlbum of filteredPodcastAlbumList) {
//     if (podcastAlbum.desk_banner_image) {
//       podcastAlbum.desk_banner_image = `${url}public${podcastAlbum.desk_banner_image}`
//     }
//     if (podcastAlbum.mob_banner_image) {
//       podcastAlbum.mob_banner_image = `${url}public${podcastAlbum.mob_banner_image}`
//     }
//     if (podcastAlbum.thumbnail_image) {
//       podcastAlbum.thumbnail_image = `${url}public${podcastAlbum.thumbnail_image}`
//     }
//     if (podcastAlbum.trailer_thumbnail_image) {
//       podcastAlbum.trailer_thumbnail_image = `${url}public${podcastAlbum.trailer_thumbnail_image}`
//     }
//   }

//   // Normalize and add sequence for merging
//   const formattedWisdomList = filteredWisdomList.map(item => ({
//     ...item._doc,
//     type: "wisdom",
//     sequence: item.sequence || 0,
//   }));

//   const formattedPodcastAlbumList = filteredPodcastAlbumList.map(item => ({
//     ...item._doc,
//     type: "podcast",
//     sequence: item.sequence || 0,
//   }));

//   // Merge the two lists and sort by sequence
//   let mergedList;
//   if (sortvalue.sequence) {
//     mergedList = [...formattedWisdomList, ...formattedPodcastAlbumList].sort((a, b) => a.sequence - b.sequence);
//   } else {
//     mergedList = [...formattedWisdomList, ...formattedPodcastAlbumList];
//   }

//   // Apply pagination
//   const paginatedList = mergedList.slice(skip, skip + limit);

//   // Response
//   res.status(200).json({
//     success: true,
//     message: "Wisdom List and Podcast Album fetched and merged successfully",
//     wisdomList: paginatedList,
//     totalWisdomList: mergedList.length,
//   });
// });

// Controller to Get the All WisdomList and PodcastAlbum for the User End
exports.getAllWisdomPodcastAlbumList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 8;
  const { language } = req.query || "en";
  const skip = (page - 1) * limit;

  let query = {
    active: 'true'
  };

  if (req.query.categoryId) {
    query.categories = req.query.categoryId;
  }

  if (req.query.language) {
    query.prefered_language = req.query.language;
  }

  // Content Type Filters
  if (req.query.contentType) {
    const contentType = req.query.contentType.toLowerCase();
    if (["article", "audio", "video"].includes(contentType)) {
      query.$or = [
        { content_type: "general", [`general_prayer_content_type.${contentType}`]: true },
        { content_type: "prayer", [`general_prayer_content_type.${contentType}`]: true },
      ];
    } else if (["jaago", "quotes", "prayer"].includes(contentType)) {
      query.content_type = contentType;
    } else if (contentType === "podcast") {
      query.content_type = undefined;
    }
  }

  if (req.query.text) {
    query.title = { $regex: req.query.text, $options: "i" };
  }

  let sortvalue = { sequence: 1 }
  if (req.query.sort === "atoz") {
    sortvalue = { title: 1 }
  } else if (req.query.sort === "ztoa") {
    sortvalue = { title: -1 }
  } else if (req.query.sort === "newest") {
    sortvalue = { createdAt: -1 }
  } else if (req.query.sort === "oldest") {
    sortvalue = { createdAt: 1 }
  }

  console.log("The Final Query value is:", query);

  // Fetch data from the databases
  const wisdomList = await WisdomList.find(query).sort(sortvalue).populate({ path: "categories", select: "active name" }).populate({ path: "tags", select: "name slug active" });
  const podcastAlbumList = await WisdomPodcastAlbumList.find(query).sort(sortvalue).populate({ path: "categories", select: "active name" }).populate({ path: "tags", select: "name slug active" });

  // Validate the Each Category and Tags Status is True For Wisdom
  const filteredWisdomList = wisdomList.filter((wisdomData) => {
    const areAllCategoriesActive = wisdomData.categories.every((cat) => cat.active);
    const areAllTagsActive = wisdomData.tags.every((tag) => tag.active);
    return areAllCategoriesActive && areAllTagsActive;
  });

  // Adding URL to the Wisdom List Resources
  for (let wisdomData of filteredWisdomList) {
    if (
      wisdomData?.content_type === "general" ||
      wisdomData?.content_type === "prayer"
    ) {
      const types = wisdomData?.general_prayer_content_type;

      if (types.article) {
        wisdomData.general_prayer_content.article.banner_image = `${url}public${wisdomData.general_prayer_content.article.banner_image}`;
        wisdomData.general_prayer_content.article.thumbnail_image = `${url}public${wisdomData.general_prayer_content.article.thumbnail_image}`;
      }
      if (types.audio) {
        wisdomData.general_prayer_content.audio.banner_image = `${url}public${wisdomData.general_prayer_content.audio.banner_image}`;
        wisdomData.general_prayer_content.audio.thumbnail_image = `${url}public${wisdomData.general_prayer_content.audio.thumbnail_image}`;
        wisdomData.general_prayer_content.audio.audiofile = `${url}public${wisdomData.general_prayer_content.audio.audiofile}`;
      }
      if (types.video) {
        wisdomData.general_prayer_content.video.banner_image = `${url}public${wisdomData.general_prayer_content.video.banner_image}`;
        wisdomData.general_prayer_content.video.thumbnail_image = `${url}public${wisdomData.general_prayer_content.video.thumbnail_image}`;
      }
    }

    if (wisdomData?.content_type === "jaago") {
      wisdomData.jaago_content.banner_image = `${url}public${wisdomData.jaago_content.banner_image}`;
      wisdomData.jaago_content.thumbnail_image = `${url}public${wisdomData.jaago_content.thumbnail_image}`;
    }

    if (wisdomData?.banner_image) {
      wisdomData.banner_image = `${url}public${wisdomData.banner_image}`;
    }
    if (wisdomData?.thumbnail_image) {
      wisdomData.thumbnail_image = `${url}public${wisdomData.thumbnail_image}`;
    }
  }

  const filteredPodcastAlbumList = podcastAlbumList.filter((podcastAlbum) => {
    const areAllCategoriesActive = podcastAlbum.categories.every((cat) => cat.active);
    const areAllTagsActive = podcastAlbum.tags.every((tag) => tag.active);
    return areAllCategoriesActive && areAllTagsActive;
  });

  // Adding URL to the Podcast Album Resourses
  for (let podcastAlbum of filteredPodcastAlbumList) {
    if (podcastAlbum.desk_banner_image) {
      podcastAlbum.desk_banner_image = `${url}public${podcastAlbum.desk_banner_image}`
    }
    if (podcastAlbum.mob_banner_image) {
      podcastAlbum.mob_banner_image = `${url}public${podcastAlbum.mob_banner_image}`
    }
    if (podcastAlbum.thumbnail_image) {
      podcastAlbum.thumbnail_image = `${url}public${podcastAlbum.thumbnail_image}`
    }
    if (podcastAlbum.trailer_thumbnail_image) {
      podcastAlbum.trailer_thumbnail_image = `${url}public${podcastAlbum.trailer_thumbnail_image}`
    }
  }

  // Normalize and add sequence for merging
  const formattedWisdomList = filteredWisdomList.map(item => ({
    ...item._doc,
    type: "wisdom",
    sequence: item.sequence || 0,
  }));

  const formattedPodcastAlbumList = filteredPodcastAlbumList.map(item => ({
    ...item._doc,
    type: "podcast",
    sequence: item.sequence || 0,
  }));

  // Merge the two lists and sort by sequence
  let mergedList;
  if (sortvalue.sequence) {
    mergedList = [...formattedWisdomList, ...formattedPodcastAlbumList].sort((a, b) => a.sequence - b.sequence);
  } else {
    mergedList = [...formattedWisdomList, ...formattedPodcastAlbumList];
  }

  // Apply pagination
  const paginatedList = mergedList.slice(skip, skip + limit);

  // Response
  res.status(200).json({
    success: true,
    message: "Wisdom List and Podcast Album fetched and merged successfully",
    wisdomList: paginatedList,
    totalWisdomList: mergedList.length,
  });
});

// Controller To Get the SingleWisdom List
exports.getSingleWisdomListBasedOnSlug = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const slug = req.params.wisdomListSlug;

  const generateImageUrl = (imagePath) => imagePath ? `${url}/public${imagePath}` : null;

  let response = null;
  let pageType = null;
  let existingCategory = await WisdomCategory.findOne({ slug: slug });

  if (existingCategory) {
    pageType = "category";
    existingCategory.banner_image = generateImageUrl(existingCategory.banner_image);
    existingCategory.thumbnail_image = generateImageUrl(existingCategory.thumbnail_image);
    existingCategory.logo_image = generateImageUrl(existingCategory.logo_image);
    response = existingCategory;
  } else {
    const existingWisdomList = await WisdomList.findOne({ slug: slug })
      .populate({
        path: "categories",
      })
      .populate({
        path: "tags",
      })
      .lean();

    if (!existingWisdomList) {
      return next(new ErrorHandler("Wisdom List Doesn't Exist or Found", 404));
    }

    pageType = "wisdomPage";
    existingWisdomList.banner_image = generateImageUrl(existingWisdomList.banner_image);
    existingWisdomList.thumbnail_image = generateImageUrl(existingWisdomList.thumbnail_image);

    response = existingWisdomList;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom is Fetched Successfully",
    wisdomData: response,
    pageType: pageType,
  });
});
