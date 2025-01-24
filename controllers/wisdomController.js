const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const {
  WisdomCategory,
  WisdomList,
  WisdomPodcastAlbumList,
  WisdomPodcastEpisodeList,
} = require("../models/wisdomModel");
const ErrorHandler = require("../utils/errorHandler");

// Wisdom Category API's
exports.createWisdomCategory = catchAsyncErrors(async (req, res, next) => {
  const {
    name,
    slug,
    metaTitle,
    sequence,
    metaKeywords,
    metaDescription,
    web,
    app,
  } = req.body;

  console.log("The req.files value is:", req.flies);
  let logoImgURL;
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

  const existingWisdomCategory = await WisdomCategory.findOne({
    name: name,
    slug: slug,
  });
  if (existingWisdomCategory) {
    return next(
      new ErrorHandler(
        "Wisdom Category is Already Exists with Provided Name or Slug"
      )
    );
  }

  const wisdomCategory = await WisdomCategory.create({
    name: name,
    slug: slug,
    metaTitle: metaTitle,
    metaDescription: metaDescription,
    metaKeywords: metaKeywords,
    web: web && JSON.parse(web),
    app: app && JSON.parse(app),
    banner_image: bannerImgURL,
    logo_image: logoImgURL,
    thumbnail_image: thumbnailImgURL,
    sequence: sequence,
  });

  res.status(200).json({
    success: true,
    wisdomCategory,
    message: "Wisdom Category is Created Successfully",
  });
});

// Controller To Get Wisdom Category
exports.getWisdomCategory = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  console.log("The req.query value is:", req.query);
  const skip = (page - 1) * limit;

  let query = {};
  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  console.log("The Query value is:", query);

  let wisdomCategoryList;
  if (req.query.exportData === "true") {
    wisdomCategoryList = await WisdomCategory.find(query);
  } else {
    wisdomCategoryList = await WisdomCategory.find(query)
      .limit(limit)
      .skip(skip);
  }
  const totalCount = await WisdomCategory.find(query).countDocuments();

  if (!wisdomCategoryList) {
    return next(
      new ErrorHandler("No Wisdom Category are Found to Fetched", 400)
    );
  }

  for (let wisdomCategory of wisdomCategoryList) {
    if (wisdomCategory.banner_image) {
      wisdomCategory.banner_image = `${url}public${wisdomCategory.banner_image}`;
    }
    if (wisdomCategory.logo_image) {
      wisdomCategory.logo_image = `${url}public${wisdomCategory.logo_image}`;
    }
    if (wisdomCategory.thumbnail_image) {
      wisdomCategory.thumbnail_image = `${url}public${wisdomCategory.thumbnail_image}`;
    }
  }

  res.status(200).json({
    success: true,
    message: "All Wisdom Category List is Fetched Successfully",
    wisdomCategoryList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalWisdomCategory: totalCount,
  });
});

// Controller To Get the SingleWisdom Category
exports.getSingleWisdomCategory = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const categoryId = req.params.categoryId;

  const existingCategory = await WisdomCategory.findById(categoryId).lean();

  if (!existingCategory) {
    return new ErrorHandler("Wisdom Category Doesn't Existing or Found", 404);
  }

  if (existingCategory) {
    existingCategory.logo_image
      ? (existingCategory.logo_image = `${url}/public${existingCategory?.logo_image}`)
      : existingCategory?.logo_image;
    existingCategory.banner_image
      ? (existingCategory.banner_image = `${url}/public${existingCategory?.banner_image}`)
      : existingCategory?.banner_image;
    existingCategory.thumbnail_image
      ? (existingCategory.thumbnail_image = `${url}/public${existingCategory?.thumbnail_image}`)
      : existingCategory?.thumbnail_image;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Category is Fetched Successfully",
    categoryData: existingCategory,
  });
});

//Controller To Update Wisdom Category
exports.updateWisdomCategory = catchAsyncErrors(async (req, res, next) => {
  const categoryId = req.params.categoryId;
  const {
    name,
    slug,
    metaTitle,
    metaDescription,
    sequence,
    metaKeywords,
    web,
    app,
    active,
  } = req.body;
  console.log("The active Value is:", active);

  // Fetch the existing Category
  const existingCategory = await WisdomCategory.findById(categoryId);
  if (!existingCategory) {
    return next(new ErrorHandler("Category Not Found", 400));
  }

  // Update Category details
  if (name) existingCategory.name = name;
  if (active !== null && active !== undefined) existingCategory.active = active;
  if (slug) existingCategory.slug = slug;
  if (metaTitle) existingCategory.metaTitle = metaTitle;
  if (metaDescription) existingCategory.metaDescription = metaDescription;
  if (metaKeywords) existingCategory.metaKeywords = metaKeywords;
  if (sequence) existingCategory.sequence = sequence;
  if (web) existingCategory.web = JSON.parse(web);
  if (app) existingCategory.app = JSON.parse(app);

  if (req.files) {
    const { thumbnail_image, banner_image, logo_image } = req.files;
    if (thumbnail_image) {
      existingCategory.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
    }
    if (banner_image) {
      existingCategory.banner_image = `/images/${banner_image[0]?.filename}`;
    }
    if (logo_image) {
      existingCategory.logo_image = `/images/${logo_image[0]?.filename}`;
    }
  }

  await existingCategory.save();

  res.status(200).json({
    success: true,
    message: "Wisdom Category is Updated Successfully",
    existingCategory,
  });
});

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
  const limit = parseInt(req.query.limit) || 5;

  console.log("The req.query value is:", req.query);
  const skip = (page - 1) * limit;
  let sortvalue = { _id: -1 };
  let query = {};

  if (req.query.categoryId) {
    query.categories = req.query.categoryId;
  }

  if (req.query.language) {
    query.language = req.query.language;
  }

  if (req.query.contentType) {
    query.contentType = req.query.contentType;
  }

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
    console.log("The Wisdom List value is:", wisdomList);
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

// Wisdom Podcast Album API's
exports.createWisdomPodcastAlbumList = catchAsyncErrors(
  async (req, res, next) => {
    let {
      title,
      shortDescription,
      slug,
      tags,
      categories,
      metaTitle,
      sequence,
      metaKeywords,
      metaDescription,
      web,
      app,
      trailer,
    } = req.body;

    console.log("The req.files value is:", req.flies);

    if (tags !== undefined) {
      if (tags) {
        tags = tags.split(",").filter(Boolean);
      } else {
        tags = [];
      }
    }

    if (categories !== undefined) {
      if (categories) {
        categories = categories.split(",").filter(Boolean);
      } else {
        categories = [];
      }
    }

    let deskBannerImgURL;
    let mobBannerImgURL;
    let thumbnailImgURL;
    let trailerThumbnailImgURL;
    if (req.files) {
      const {
        desk_banner_image,
        mob_banner_image,
        thumbnail_image,
        trailer_thumbnail_image,
      } = req.files;

      if (desk_banner_image) {
        deskBannerImgURL = `/images/${desk_banner_image[0]?.filename}`;
      }
      if (mob_banner_image) {
        mobBannerImgURL = `/images/${mob_banner_image[0]?.filename}`;
      }
      if (thumbnail_image) {
        thumbnailImgURL = `/images/${thumbnail_image[0]?.filename}`;
      }
      if (trailer_thumbnail_image) {
        trailerThumbnailImgURL = `/images/${trailer_thumbnail_image[0]?.filename}`;
      }
    }

    const existingWisdomPodcastAlbumList = await WisdomPodcastAlbumList.findOne(
      {
        title: title,
        slug: slug,
      }
    );
    if (existingWisdomPodcastAlbumList) {
      return next(
        new ErrorHandler(
          "Wisdom Podcast Album List is Already Exists with Provided Title or Slug"
        )
      );
    }

    const wisdomPodcastAlbumList = await WisdomPodcastAlbumList.create({
      title: title,
      slug: slug,
      shortDescription: shortDescription,
      tags: tags,
      categories: categories,
      metaTitle: metaTitle,
      metaDescription: metaDescription,
      metaKeywords: metaKeywords,
      trailer: trailer && JSON.parse(trailer),
      web: web && JSON.parse(web),
      app: app && JSON.parse(app),
      desk_banner_image: deskBannerImgURL,
      mob_banner_image: mobBannerImgURL,
      thumbnail_image: thumbnailImgURL,
      trailer_thumbnail_image: trailerThumbnailImgURL,
      sequence: sequence,
    });

    res.status(200).json({
      success: true,
      wisdomPodcastAlbumList,
      message: "Wisdom Podcast Album List is Created Successfully",
    });
  }
);

// Controller To Get Wisdom Podcast Album List
exports.getWisdomPodcastAlbumList = catchAsyncErrors(async (req, res, next) => {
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

  console.log("The Query value is:", query);

  let wisdomPodcastAlbumList;
  if (req.query.exportData === "true") {
    wisdomPodcastAlbumList = await WisdomPodcastAlbumList.find(query);
  } else {
    wisdomPodcastAlbumList = await WisdomPodcastAlbumList.find(query)
      .limit(limit)
      .skip(skip);
  }
  const totalCount = await WisdomPodcastAlbumList.find(query).countDocuments();

  if (!wisdomPodcastAlbumList) {
    return next(
      new ErrorHandler("No Wisdom Podcast Album List are Found to Fetched", 400)
    );
  }

  for (let wisdomPodcastAlbum of wisdomPodcastAlbumList) {
    if (wisdomPodcastAlbum.desk_banner_image) {
      wisdomPodcastAlbum.desk_banner_image = `${url}public${wisdomPodcastAlbum.desk_banner_image}`;
    }
    if (wisdomPodcastAlbum.mob_banner_image) {
      wisdomPodcastAlbum.mob_banner_image = `${url}public${wisdomPodcastAlbum.mob_banner_image}`;
    }
    if (wisdomPodcastAlbum.thumbnail_image) {
      wisdomPodcastAlbum.thumbnail_image = `${url}public${wisdomPodcastAlbum.thumbnail_image}`;
    }
    if (wisdomPodcastAlbum.trailer_thumbnail_image) {
      wisdomPodcastAlbum.trailer_thumbnail_image = `${url}public${wisdomPodcastAlbum.trailer_thumbnail_image}`;
    }
  }

  res.status(200).json({
    success: true,
    message: "All Wisdom Podcast Album List is Fetched Successfully",
    wisdomPodcastAlbumList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalWisdomPodcastAlbum: totalCount,
  });
});

// Controller To Get the SingleWisdom Album List
exports.getSingleWisdomPodcastAlbum = catchAsyncErrors(
  async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const podcastAlbumId = req.params.podcastAlbumId;

    const existingWisdomPodcastAlbum = await WisdomPodcastAlbumList.findById(
      podcastAlbumId
    )
      .populate({
        path: "categories",
      })
      .populate({
        path: "tags",
      })
      .lean();

    if (!existingWisdomPodcastAlbum) {
      return new ErrorHandler("Wisdom Category Doesn't Existing or Found", 404);
    }

    if (existingWisdomPodcastAlbum) {
      existingWisdomPodcastAlbum.desk_banner_image
        ? (existingWisdomPodcastAlbum.desk_banner_image = `${url}/public${existingWisdomPodcastAlbum?.desk_banner_image}`)
        : existingWisdomPodcastAlbum?.desk_banner_image;
      existingWisdomPodcastAlbum.mob_banner_image
        ? (existingWisdomPodcastAlbum.mob_banner_image = `${url}/public${existingWisdomPodcastAlbum?.mob_banner_image}`)
        : existingWisdomPodcastAlbum?.mob_banner_image;
      existingWisdomPodcastAlbum.thumbnail_image
        ? (existingWisdomPodcastAlbum.thumbnail_image = `${url}/public${existingWisdomPodcastAlbum?.thumbnail_image}`)
        : existingWisdomPodcastAlbum?.thumbnail_image;
      existingWisdomPodcastAlbum.trailer_thumbnail_image
        ? (existingWisdomPodcastAlbum.trailer_thumbnail_image = `${url}/public${existingWisdomPodcastAlbum?.trailer_thumbnail_image}`)
        : existingWisdomPodcastAlbum?.trailer_thumbnail_image;
    }

    res.status(200).json({
      success: true,
      message: "Wisdom Podcast Album is Fetched Successfully",
      wisdomPodcastAlbumData: existingWisdomPodcastAlbum,
    });
  }
);

//Controller To Update Wisdom Podcast Album
exports.updateWisdomPodcastAlbum = catchAsyncErrors(async (req, res, next) => {
  const podcastAlbumId = req.params.podcastAlbumId;
  let {
    title,
    shortDescription,
    slug,
    trailer,
    sequence,
    tags,
    categories,
    metaTitle,
    metaKeywords,
    metaDescription,
    web,
    app,
    active,
  } = req.body;
  console.log("The active Value is:", active);

  // Fetch the existing Category
  const existingWisdomPodcastAlbum = await WisdomPodcastAlbumList.findById(
    podcastAlbumId
  );
  if (!existingWisdomPodcastAlbum) {
    return next(new ErrorHandler("Wisdom Podcast Album is Not Found", 400));
  }

  if (tags !== undefined) {
    if (tags) {
      tags = tags?.split(",").filter(Boolean);
    } else {
      tags = [];
    }
  }

  if (categories !== undefined) {
    if (categories) {
      categories = categories?.split(",").filter(Boolean);
    } else {
      categories = [];
    }
  }

  // Update Category details
  if (title) existingWisdomPodcastAlbum.title = title;
  if (shortDescription)
    existingWisdomPodcastAlbum.shortDescription = shortDescription;
  if (active !== null && active !== undefined)
    existingWisdomPodcastAlbum.active = active;
  if (slug) existingWisdomPodcastAlbum.slug = slug;
  if (metaTitle) existingWisdomPodcastAlbum.metaTitle = metaTitle;
  if (metaDescription)
    existingWisdomPodcastAlbum.metaDescription = metaDescription;
  if (metaKeywords) existingWisdomPodcastAlbum.metaKeywords = metaKeywords;
  if (tags) existingWisdomPodcastAlbum.tags = tags;
  if (categories) existingWisdomPodcastAlbum.categories = categories;
  if (sequence) existingWisdomPodcastAlbum.sequence = sequence;
  if (trailer) existingWisdomPodcastAlbum.trailer = JSON.parse(trailer);
  if (web) existingWisdomPodcastAlbum.web = JSON.parse(web);
  if (app) existingWisdomPodcastAlbum.app = JSON.parse(app);

  if (req.files) {
    const {
      thumbnail_image,
      desk_banner_image,
      mob_banner_image,
      trailer_thumbnail_image,
    } = req.files;
    if (thumbnail_image) {
      existingWisdomPodcastAlbum.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
    }
    if (desk_banner_image) {
      existingWisdomPodcastAlbum.banner_image = `/images/${desk_banner_image[0]?.filename}`;
    }
    if (mob_banner_image) {
      existingWisdomPodcastAlbum.mob_banner_image = `/images/${mob_banner_image[0]?.filename}`;
    }
    if (trailer_thumbnail_image) {
      existingWisdomPodcastAlbum.trailer_thumbnail_image = `/images/${trailer_thumbnail_image[0]?.filename}`;
    }
  }

  await existingWisdomPodcastAlbum.save();

  res.status(200).json({
    success: true,
    message: "Wisdom Podcast Album is Updated Successfully",
    existingWisdomPodcastAlbum,
  });
});

// Wisdom Podcast Episode List API's
exports.createWisdomPodcastEpisodeList = catchAsyncErrors(
  async (req, res, next) => {
    let {
      title,
      shortDescription,
      slug,
      sequence,
      parentAlbum,
      tags,
      categories,
      prefered_language,
      content_type,
      episodeContent,
      metaTitle,
      metaDescription,
      metaKeywords,
      web,
      app,
    } = req.body;

    if (tags !== undefined) {
      if (tags) {
        tags = tags?.split(",").filter(Boolean);
      } else {
        tags = [];
      }
    }

    if (categories !== undefined) {
      if (categories) {
        categories = categories?.split(",").filter(Boolean);
      } else {
        categories = [];
      }
    }

    let episodeLogoImgURL;
    let bannerImgURL;
    let thumbnailImgURL;
    if (req.files) {
      const { episodeLogo_image, banner_image, thumbnail_image } = req.files;

      if (episodeLogo_image) {
        episodeLogoImgURL = `/images/${episodeLogo_image[0]?.filename}`;
      }

      if (banner_image) {
        bannerImgURL = `/images/${banner_image[0]?.filename}`;
      }
      if (thumbnail_image) {
        thumbnailImgURL = `/images/${thumbnail_image[0]?.filename}`;
      }
    }

    const existingWisdomPodcastEpisode = await WisdomPodcastEpisodeList.findOne(
      {
        title: title,
        slug: slug,
      }
    );
    if (existingWisdomPodcastEpisode) {
      return next(
        new ErrorHandler(
          "Wisdom Podcast Episode is Already Exists with Provided Title or Slug"
        )
      );
    }

    const wisdomPodcastEpisode = await WisdomPodcastEpisodeList.create({
      title: title,
      shortDescription: shortDescription,
      slug: slug,
      tags: tags,
      parentAlbum: parentAlbum,
      categories: categories,
      prefered_language: prefered_language,
      content_type: content_type && JSON.parse(content_type),
      episodeContent: episodeContent && JSON.parse(episodeContent),
      metaTitle: metaTitle,
      metaDescription: metaDescription,
      metaKeywords: metaKeywords,
      web: web && JSON.parse(web),
      app: app && JSON.parse(app),
      episodeLogo_image: episodeLogoImgURL,
      banner_image: bannerImgURL,
      thumbnail_image: thumbnailImgURL,
      sequence: sequence,
    });

    res.status(200).json({
      success: true,
      wisdomPodcastEpisode,
      message: "Wisdom Podcast Episode is Created Successfully",
    });
  }
);

// Controller To Get Wisdom Podcast Episode List
exports.getWisdomPodcastEpisodeList = catchAsyncErrors(
  async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    console.log("The req.query value is:", req.query);
    const skip = (page - 1) * limit;

    let query = {};
    if (req.query.field && req.query.text) {
      const field = req.query.field;
      query[field] = { $regex: req.query.text, $options: "i" };
    }

    if (req.query.active) {
      query.active = req.query.active === "true";
    }

    console.log("The Query value is:", query);

    let wisdomPodcastEpisodeList;
    if (req.query.exportData === "true") {
      wisdomPodcastEpisodeList = await WisdomPodcastEpisodeList.find(query);
    } else {
      wisdomPodcastEpisodeList = await WisdomPodcastEpisodeList.find(query)
        .limit(limit)
        .skip(skip);
    }
    const totalCount = await WisdomPodcastEpisodeList.find(
      query
    ).countDocuments();

    if (!wisdomPodcastEpisodeList) {
      return next(
        new ErrorHandler("No Wisdom Podcast Episode are Found to Fetched", 400)
      );
    }

    res.status(200).json({
      success: true,
      message: "All Wisdom Podcast Episode is Fetched Successfully",
      wisdomPodcastEpisodeList,
      currentPage: page,
      limit: limit,
      skip: skip,
      totalPage: Math.ceil(totalCount / limit),
      totalWisdomPodcastEpisode: totalCount,
    });
  }
);

// Controller To Get the SingleWisdom Podcast Episode
exports.getSingleWisdomPodcastEpisode = catchAsyncErrors(
  async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
    const episodeId = req.params.episodeId;

    const existingWisdomPodcastEpisode =
      await WisdomPodcastEpisodeList.findById(episodeId)
        .populate({
          path: "tags",
        })
        .populate({
          path: "categories",
        })
        .lean();

    console.log(
      "The episdoeId and existingWisdomPodcastEpisode value is:",
      episodeId,
      existingWisdomPodcastEpisode
    );

    if (!existingWisdomPodcastEpisode) {
      return new ErrorHandler(
        "Wisdom Podcast Episode List Doesn't Existing or Found",
        404
      );
    }

    if (existingWisdomPodcastEpisode) {
      existingWisdomPodcastEpisode.banner_image
        ? (existingWisdomPodcastEpisode.banner_image = `${url}/public${existingWisdomPodcastEpisode?.banner_image}`)
        : existingWisdomPodcastEpisode?.banner_image;
      existingWisdomPodcastEpisode.episodeLogo_image
        ? (existingWisdomPodcastEpisode.episodeLogo_image = `${url}/public${existingWisdomPodcastEpisode?.episodeLogo_image}`)
        : existingWisdomPodcastEpisode?.episodeLogo_image;
      existingWisdomPodcastEpisode.thumbnail_image
        ? (existingWisdomPodcastEpisode.thumbnail_image = `${url}/public${existingWisdomPodcastEpisode?.thumbnail_image}`)
        : existingWisdomPodcastEpisode?.thumbnail_image;
    }

    res.status(200).json({
      success: true,
      message: "Wisdom Podcast Episode is Fetched Successfully",
      listData: existingWisdomPodcastEpisode,
    });
  }
);

//Controller To Update Wisdom Podcast Episdoe List
exports.updateWisdomPodcastEpisode = catchAsyncErrors(
  async (req, res, next) => {
    const episodeId = req.params.episodeId;
    let {
      title,
      shortDescription,
      slug,
      sequence,
      parentAlbum,
      active,
      tags,
      categories,
      prefered_language,
      content_type,
      episodeContent,
      metaTitle,
      metaKeywords,
      metaDescription,
      web,
      app,
    } = req.body;
    console.log("The active Value is:", active);

    if (tags !== undefined) {
      if (tags) {
        tags = tags?.split(",").filter(Boolean);
      } else {
        tags = [];
      }
    }

    if (categories !== undefined) {
      if (categories) {
        categories = categories?.split(",").filter(Boolean);
      } else {
        categories = [];
      }
    }

    // Fetch the existing Wisdom Podcast Episode
    const existingWisdomPodcastEpisode =
      await WisdomPodcastEpisodeList.findById(episodeId);
    if (!existingWisdomPodcastEpisode) {
      return next(new ErrorHandler("Wisdom Podcast Episode is Not Found", 400));
    }

    // Update List details
    if (title) existingWisdomPodcastEpisode.title = title;
    if (shortDescription)
      existingWisdomPodcastEpisode.shortDescription = shortDescription;
    if (active !== null && active !== undefined)
      existingWisdomPodcastEpisode.active = active;
    if (parentAlbum) existingWisdomPodcastEpisode.parentAlbum = parentAlbum;
    if (tags) existingWisdomPodcastEpisode.tags = tags;
    if (categories) existingWisdomPodcastEpisode.categories = categories;
    if (slug) existingWisdomPodcastEpisode.slug = slug;
    if (prefered_language)
      existingWisdomPodcastEpisode.prefered_language = prefered_language;
    if (content_type)
      existingWisdomPodcastEpisode.content_type = JSON.parse(content_type);
    if (episodeContent)
      existingWisdomPodcastEpisode.episodeContent = JSON.parse(episodeContent);
    if (metaTitle) existingWisdomPodcastEpisode.metaTitle = metaTitle;
    if (metaDescription)
      existingWisdomPodcastEpisode.metaDescription = metaDescription;
    if (metaKeywords) existingWisdomPodcastEpisode.metaKeywords = metaKeywords;
    if (sequence) existingWisdomPodcastEpisode.sequence = sequence;
    if (web) existingWisdomPodcastEpisode.web = JSON.parse(web);
    if (app) existingWisdomPodcastEpisode.app = JSON.parse(app);

    if (req.files) {
      const { thumbnail_image, banner_image, episodeLogo_image } = req.files;
      if (thumbnail_image) {
        existingWisdomPodcastEpisode.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
      }
      if (banner_image) {
        existingWisdomPodcastEpisode.banner_image = `/images/${banner_image[0]?.filename}`;
      }
      if (episodeLogo_image) {
        existingWisdomPodcastEpisode.episodeLogo_image = `/images/${episodeLogo_image[0]?.filename}`;
      }
    }

    await existingWisdomPodcastEpisode.save();

    res.status(200).json({
      success: true,
      message: "Wisdom Podcast Episode is Updated Successfully",
      existingWisdomPodcastEpisode,
    });
  }
);
