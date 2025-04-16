const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const WisdomCategory = require("../../models/wisdom/wisdomCategory");
const WisdomList = require("../../models/wisdom/wisdomList");
const WisdomPodcastAlbumList = require("../../models/wisdom/wisdomPodcastAlbum");
const { cleanS3Path } = require("../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");
const { wisdomReserveKeywords } = require("../../utils/reserveKeywords");

// Wisdom List API's
const createWisdomList = catchAsyncErrors(async (req, res, next) => {
  let {
    title,
    shortDescription,
    slug,
    sequence,
    tags,
    categories,
    createdAt,
    prefered_language,
    content_type,
    google_speech,
    general_prayer_content_type,
    general_prayer_content,
    jaago_content,
    quotes_content,
    metaTitle,
    metaKeywords,
    metaDescription,
    web,
    app,
    prefered_content_type,
  } = req.body;

  // Check if the Slug is a Reserve Keyword
  if (wisdomReserveKeywords.includes(slug.toLowerCase())) {
    return next(
      new ErrorHandler("This slug is reserved and cannot be used.", 400)
    );
  }

  // Check if the Slug is Already Exists in the Wisdom Category
  const existingSlugs = await WisdomCategory.findOne({ slug });
  if (existingSlugs) {
    return next(
      new ErrorHandler(
        "This slug already exists in WisdomCategory. Please choose another.",
        400
      )
    );
  }

  let bannerImgURL;
  let thumbnailImgURL;
  if (req.files) {
    const { logo_image, banner_image, thumbnail_image } = req.files;

    if (logo_image) {
      logoImgURL = logo_image[0]?.key;
    }
    if (banner_image) {
      bannerImgURL = banner_image[0]?.key;
    }
    if (thumbnail_image) {
      thumbnailImgURL = thumbnail_image[0]?.key;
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
    jaago_content: jaago_content && JSON.parse(jaago_content),
    quotes_content: quotes_content,
    metaTitle: metaTitle,
    metaDescription: metaDescription,
    metaKeywords: metaKeywords,
    web: web && JSON.parse(web),
    app: app && JSON.parse(app),
    banner_image: bannerImgURL,
    thumbnail_image: thumbnailImgURL,
    sequence: sequence,
    createdAt: createdAt ? new Date(createdAt) : Date.now(),
  });

  res.status(200).json({
    success: true,
    wisdomList,
    message: "Wisdom List is Created Successfully",
  });
});

// Controller To Get Wisdom List
const getWisdomList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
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
    wisdomList = await WisdomList.find(query)
      .limit(limit)
      .skip(skip)
      .sort(sortvalue);
  }
  const totalCount = await WisdomList.find(query).countDocuments();

  if (!wisdomList) {
    return next(new ErrorHandler("No Wisdom List are Found to Fetched", 400));
  }

  for (let wisdomData of wisdomList) {
    if (
      wisdomData?.content_type === "general" ||
      wisdomData?.content_type === "prayer"
    ) {
      const types = wisdomData?.general_prayer_content_type;

      if (types?.article) {
        wisdomData.general_prayer_content.article.banner_image =
          await getFullS3Url(
            wisdomData.general_prayer_content.article.banner_image
          );
        wisdomData.general_prayer_content.article.thumbnail_image =
          await getFullS3Url(
            wisdomData.general_prayer_content.article.thumbnail_image
          );
      }
      if (types?.audio) {
        wisdomData.general_prayer_content.audio.banner_image =
          await getFullS3Url(
            wisdomData.general_prayer_content.audio.banner_image
          );
        wisdomData.general_prayer_content.audio.thumbnail_image =
          await getFullS3Url(
            wisdomData.general_prayer_content.audio.thumbnail_image
          );
        wisdomData.general_prayer_content.audio.audiofile = await getFullS3Url(
          wisdomData.general_prayer_content.audio.audiofile
        );
      }
      if (types?.video) {
        wisdomData.general_prayer_content.video.banner_image =
          await getFullS3Url(
            wisdomData.general_prayer_content.video.banner_image
          );
        wisdomData.general_prayer_content.video.thumbnail_image =
          await getFullS3Url(
            wisdomData.general_prayer_content.video.thumbnail_image
          );
      }
    }

    if (wisdomData?.content_type === "jaago") {
      wisdomData.jaago_content.banner_image = await getFullS3Url(
        wisdomData.jaago_content.banner_image
      );
      wisdomData.jaago_content.thumbnail_image = await getFullS3Url(
        wisdomData.jaago_content.thumbnail_image
      );
    }

    if (wisdomData?.banner_image) {
      wisdomData.banner_image = await getFullS3Url(wisdomData.banner_image);
    }
    if (wisdomData?.thumbnail_image) {
      wisdomData.thumbnail_image = await getFullS3Url(
        wisdomData.thumbnail_image
      );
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
const getSingleWisdomList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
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
    return next(new ErrorHandler("Wisdom List Doesn't Exist or Found", 404));
  }
  existingWisdomList.banner_image = await getFullS3Url(
    existingWisdomList.banner_image
  );
  existingWisdomList.thumbnail_image = await getFullS3Url(
    existingWisdomList.thumbnail_image
  );

  if (existingWisdomList.general_prayer_content) {
    if (existingWisdomList.general_prayer_content.article) {
      existingWisdomList.general_prayer_content.article.banner_image =
        await getFullS3Url(
          existingWisdomList.general_prayer_content.article.banner_image
        );
      existingWisdomList.general_prayer_content.article.thumbnail_image =
        await getFullS3Url(
          existingWisdomList.general_prayer_content.article.thumbnail_image
        );
    }
    if (existingWisdomList.general_prayer_content.video) {
      existingWisdomList.general_prayer_content.video.banner_image =
        await getFullS3Url(
          existingWisdomList.general_prayer_content.video.banner_image
        );
      existingWisdomList.general_prayer_content.video.thumbnail_image =
        await getFullS3Url(
          existingWisdomList.general_prayer_content.video.thumbnail_image
        );
    }
    if (existingWisdomList.general_prayer_content.audio) {
      existingWisdomList.general_prayer_content.audio.banner_image =
        await getFullS3Url(
          existingWisdomList.general_prayer_content.audio.banner_image
        );
      existingWisdomList.general_prayer_content.audio.thumbnail_image =
        await getFullS3Url(
          existingWisdomList.general_prayer_content.audio.thumbnail_image
        );
      existingWisdomList.general_prayer_content.audio.audiofile =
        await getFullS3Url(
          existingWisdomList.general_prayer_content.audio.audiofile
        );
    }
  }

  if (existingWisdomList.web?.quotes?.quote_image) {
    existingWisdomList.web.quotes.quote_image.en = await getFullS3Url(
      existingWisdomList.web.quotes.quote_image.en
    );
    existingWisdomList.web.quotes.quote_image.hi = await getFullS3Url(
      existingWisdomList.web.quotes.quote_image.hi
    );
  }

  if (existingWisdomList.app?.quotes?.quote_image) {
    existingWisdomList.app.quotes.quote_image.en = await getFullS3Url(
      existingWisdomList.app.quotes.quote_image.en
    );
    existingWisdomList.app.quotes.quote_image.hi = await getFullS3Url(
      existingWisdomList.app.quotes.quote_image.hi
    );
  }

  res.status(200).json({
    success: true,
    message: "Wisdom List Fetched Successfully",
    listData: existingWisdomList,
  });
});

//Controller To Update Wisdom List
const updateWisdomList = catchAsyncErrors(async (req, res, next) => {
  const listId = req.params.listId;
  let {
    title,
    shortDescription,
    slug,
    sequence,
    active,
    tags,
    categories,
    createdAt,
    prefered_language,
    content_type,
    google_speech,
    prefered_content_type,
    general_prayer_content_type,
    general_prayer_content,
    jaago_content,
    quotes_content,
    metaTitle,
    metaKeywords,
    metaDescription,
    web,
    app,
  } = req.body;

  // Fetch the existing WisdomList
  const existingWisdomList = await WisdomList.findById(listId);
  if (!existingWisdomList) {
    return next(new ErrorHandler("List Not Found", 400));
  }

  // Check if the Slug is a Reserve Keyword
  if (wisdomReserveKeywords.includes(slug.toLowerCase())) {
    return next(
      new ErrorHandler("This slug is reserved and cannot be used.", 400)
    );
  }

  // Check if the Slug is Already Exists in the Wisdom Category
  const existingSlugs = await WisdomCategory.findOne({ slug });
  if (existingSlugs) {
    return next(
      new ErrorHandler(
        "This slug already exists in WisdomCategory. Please choose another.",
        400
      )
    );
  }

  // Clean the Domain from the content and save in the Database
  if (general_prayer_content) {
    general_prayer_content = JSON.parse(general_prayer_content);
    if (general_prayer_content?.article) {
      general_prayer_content.article.banner_image = cleanS3Path(
        general_prayer_content?.article?.banner_image
      );
      general_prayer_content.article.thumbnail_image = cleanS3Path(
        general_prayer_content?.article?.thumbnail_image
      );
    }
    if (general_prayer_content?.audio) {
      general_prayer_content.audio.banner_image = cleanS3Path(
        general_prayer_content?.audio?.banner_image
      );
      general_prayer_content.audio.thumbnail_image = cleanS3Path(
        general_prayer_content?.audio?.thumbnail_image
      );
      general_prayer_content.audio.audiofile = cleanS3Path(
        general_prayer_content?.audio.audiofile
      );
    }
    if (general_prayer_content?.video) {
      general_prayer_content.video.banner_image = cleanS3Path(
        general_prayer_content?.video?.banner_image
      );
      general_prayer_content.video.thumbnail_image = cleanS3Path(
        general_prayer_content?.video?.thumbnail_image
      );
    }
  }

  if (jaago_content) {
    jaago_content = JSON.parse(jaago_content);
    if (jaago_content?.banner_image) {
      jaago_content.banner_image = cleanS3Path(jaago_content?.banner_image);
    }
    if (jaago_content?.thumbnail_image) {
      jaago_content.thumbnail_image = cleanS3Path(
        jaago_content?.thumbnail_image
      );
    }
  }

  if (web) {
    web = JSON.parse(web);
  }
  if (app) {
    app = JSON.parse(app);
  }

  if (content_type === "quotes" && quotes_content === "image") {
    if (web.quotes) {
      web.quotes.quote_image.en = cleanS3Path(web.quotes.quote_image.en);
      web.quotes.quote_image.hi = cleanS3Path(web.quotes.quote_image.hi);
    }
    if (app.quotes) {
      app.quotes.quote_image.en = cleanS3Path(app.quotes.quote_image.en);
      app.quotes.quote_image.hi = cleanS3Path(app.quotes.quote_image.hi);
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
    existingWisdomList.general_prayer_content = general_prayer_content;
  if (jaago_content) existingWisdomList.jaago_content = jaago_content;
  if (quotes_content) existingWisdomList.quotes_content = quotes_content;
  if (metaTitle) existingWisdomList.metaTitle = metaTitle;
  if (metaDescription) existingWisdomList.metaDescription = metaDescription;
  if (metaKeywords) existingWisdomList.metaKeywords = metaKeywords;
  if (sequence) existingWisdomList.sequence = sequence;
  if (web) existingWisdomList.web = web;
  if (app) existingWisdomList.app = app;

  if (req.files) {
    const { thumbnail_image, banner_image, logo_image } = req.files;
    if (thumbnail_image) {
      existingWisdomList.thumbnail_image = thumbnail_image[0]?.key;
    }
    if (banner_image) {
      existingWisdomList.banner_image = banner_image[0]?.key;
    }
    if (logo_image) {
      existingWisdomList.logo_image = logo_image[0]?.key;
    }
  }

  if (createdAt) {
    existingWisdomList.set("createdAt", new Date(createdAt));
  }

  await existingWisdomList.save();

  res.status(200).json({
    success: true,
    message: "Wisdom List is Updated Successfully",
    existingWisdomList,
  });
});

// Controller to Get the All WisdomList and PodcastAlbum for the User End
const getAllWisdomPodcastAlbumList = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;

    const selectedLanguage = req.query.selectedLanguage || "en";
    const type = req.query.type || "web";
    const skip = (page - 1) * limit;

    let query = {
      active: "true",
      [`${type}.active`]: "true",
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
          {
            content_type: "general",
            [`general_prayer_content_type.${contentType}`]: true,
          },
          {
            content_type: "prayer",
            [`general_prayer_content_type.${contentType}`]: true,
          },
        ];
      } else if (["jaago", "quotes", "prayer"].includes(contentType)) {
        query.content_type = contentType;
      } else if (contentType === "podcast") {
        query.content_type = undefined;
      }
    }

    if (req.query.text) {
      query.$or = [
        {
          [`${type}.general_prayer.title.${selectedLanguage}`]: {
            $regex: req.query.text,
            $options: "i",
          },
        },
        {
          [`${type}.quotes.title.${selectedLanguage}`]: {
            $regex: req.query.text,
            $options: "i",
          },
        },
        {
          [`${type}.jaago.title.${selectedLanguage}`]: {
            $regex: req.query.text,
            $options: "i",
          },
        },
      ];
    }

    let sortvalue = { sequence: 1 };
    if (req.query.sort === "atoz") {
      sortvalue = { title: 1 };
    } else if (req.query.sort === "ztoa") {
      sortvalue = { title: -1 };
    } else if (req.query.sort === "newest") {
      sortvalue = { createdAt: -1 };
    } else if (req.query.sort === "oldest") {
      sortvalue = { createdAt: 1 };
    }

    // Fetch data from the databases
    const wisdomList = await WisdomList.find(query)
      .sort(sortvalue)
      .populate({ path: "categories", select: "active name" })
      .populate({ path: "tags", select: "name slug active" });
    const podcastAlbumList = await WisdomPodcastAlbumList.find(query)
      .sort(sortvalue)
      .populate({ path: "categories", select: "active name" })
      .populate({ path: "tags", select: "name slug active" });

    // Validate the Each Category and Tags Status is True For Wisdom
    const filteredWisdomList = wisdomList.filter((wisdomData) => {
      const areAllCategoriesActive = wisdomData.categories.every(
        (cat) => cat.active
      );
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

        if (types?.article) {
          wisdomData.general_prayer_content.article.banner_image =
            await getFullS3Url(
              wisdomData.general_prayer_content.article.banner_image
            );
          wisdomData.general_prayer_content.article.thumbnail_image =
            await getFullS3Url(
              wisdomData.general_prayer_content.article.thumbnail_image
            );
        }
        if (types?.audio) {
          wisdomData.general_prayer_content.audio.banner_image =
            await getFullS3Url(
              wisdomData.general_prayer_content.audio.banner_image
            );
          wisdomData.general_prayer_content.audio.thumbnail_image =
            await getFullS3Url(
              wisdomData.general_prayer_content.audio.thumbnail_image
            );
          wisdomData.general_prayer_content.audio.audiofile =
            await getFullS3Url(
              wisdomData.general_prayer_content.audio.audiofile
            );
        }
        if (types?.video) {
          wisdomData.general_prayer_content.video.banner_image =
            await getFullS3Url(
              wisdomData.general_prayer_content.video.banner_image
            );
          wisdomData.general_prayer_content.video.thumbnail_image =
            await getFullS3Url(
              wisdomData.general_prayer_content.video.thumbnail_image
            );
        }
      }

      if (wisdomData?.content_type === "jaago") {
        wisdomData.jaago_content.banner_image = await getFullS3Url(
          wisdomData.jaago_content.banner_image
        );
        wisdomData.jaago_content.thumbnail_image = await getFullS3Url(
          wisdomData.jaago_content.thumbnail_image
        );
      }

      if (wisdomData?.banner_image) {
        wisdomData.banner_image = await getFullS3Url(wisdomData.banner_image);
      }
      if (wisdomData?.thumbnail_image) {
        wisdomData.thumbnail_image = await getFullS3Url(
          wisdomData.thumbnail_image
        );
      }
    }

    const filteredPodcastAlbumList = podcastAlbumList.filter((podcastAlbum) => {
      const areAllCategoriesActive = podcastAlbum.categories.every(
        (cat) => cat.active
      );
      const areAllTagsActive = podcastAlbum.tags.every((tag) => tag.active);
      return areAllCategoriesActive && areAllTagsActive;
    });

    // Adding URL to the Podcast Album Resourses
    for (let podcastAlbum of filteredPodcastAlbumList) {
      if (podcastAlbum.desk_banner_image) {
        podcastAlbum.desk_banner_image = await getFullS3Url(
          podcastAlbum.desk_banner_image
        );
      }
      if (podcastAlbum.mob_banner_image) {
        podcastAlbum.mob_banner_image = await getFullS3Url(
          podcastAlbum.mob_banner_image
        );
      }
      if (podcastAlbum.thumbnail_image) {
        podcastAlbum.thumbnail_image = await getFullS3Url(
          podcastAlbum.thumbnail_image
        );
      }
      if (podcastAlbum.trailer_thumbnail_image) {
        podcastAlbum.trailer_thumbnail_image = await getFullS3Url(
          podcastAlbum.trailer_thumbnail_image
        );
      }
    }

    // Normalize and add sequence for merging
    const formattedWisdomList = await Promise.all(
      filteredWisdomList.map(async (wisdomData) => {
        const formattedData = {
          ...wisdomData._doc,
          type: "wisdom",
          sequence: wisdomData.sequence || 0,
        };

        if (type === "web") {
          delete formattedData.app;
          if (wisdomData.web) {
            if (wisdomData.web.general_prayer) {
              formattedData.web.general_prayer.title =
                wisdomData.web.general_prayer.title?.[selectedLanguage] || "";
              formattedData.web.general_prayer.description =
                wisdomData.web.general_prayer.description?.[selectedLanguage] ||
                "";
              formattedData.web.general_prayer.shortDescription =
                wisdomData.web.general_prayer.shortDescription?.[
                selectedLanguage
                ] || "";
            }
            if (wisdomData.web.quotes.text) {
              formattedData.web.quotes.text.by =
                wisdomData.web.quotes.text.by?.[selectedLanguage] || "";
              formattedData.web.quotes.text.quote =
                wisdomData.web.quotes.text.quote?.[selectedLanguage] || "";
            }
            if (wisdomData.web.jaago) {
              formattedData.web.jaago.title =
                wisdomData.web.jaago.title?.[selectedLanguage] || "";
              formattedData.web.jaago.shortDescription =
                wisdomData.web.jaago.shortDescription?.[selectedLanguage] || "";
            }
            if (
              wisdomData?.content_type === "quotes" &&
              wisdomData?.quotes_content === "image"
            ) {
              formattedData.web.quotes.quote_image = await getFullS3Url(
                wisdomData?.web?.quotes?.quote_image[selectedLanguage]
              );
            }
          }
        }
        if (type === "app") {
          delete formattedData.web;
          if (wisdomData.app) {
            if (wisdomData.app.general_prayer) {
              formattedData.app.general_prayer.title =
                wisdomData.app.general_prayer.title?.[selectedLanguage] || "";
              formattedData.app.general_prayer.description =
                wisdomData.app.general_prayer.description?.[selectedLanguage] ||
                "";
              formattedData.app.general_prayer.shortDescription =
                wisdomData.app.general_prayer.shortDescription?.[
                selectedLanguage
                ] || "";
            }
            if (wisdomData.app.quotes.text) {
              formattedData.app.quotes.text.by =
                wisdomData.app.quotes.text.by?.[selectedLanguage] || "";
              formattedData.app.quotes.text.quote =
                wisdomData.app.quotes.text.quote?.[selectedLanguage] || "";
            }
            if (wisdomData.app.jaago) {
              formattedData.app.jaago.title =
                wisdomData.app.jaago.title?.[selectedLanguage] || "";
              formattedData.app.jaago.shortDescription =
                wisdomData.app.jaago.shortDescription?.[selectedLanguage] || "";
            }
            if (
              wisdomData?.content_type === "quotes" &&
              wisdomData?.quotes_content === "image"
            ) {
              formattedData.app.quotes.quote_image = await getFullS3Url(
                wisdomData?.app?.quotes?.quote_image[selectedLanguage]
              );
            }
          }
        }

        return formattedData;
      })
    );

    const formattedPodcastAlbumList = filteredPodcastAlbumList.map(
      (podcastAlbum) => {
        const formattedData = {
          ...podcastAlbum._doc,
          type: "podcast",
          sequence: podcastAlbum.sequence || 0,
        };

        if (podcastAlbum.trailer) {
          formattedData.trailer = {
            ...podcastAlbum.trailer,
            title: podcastAlbum.trailer.title?.[selectedLanguage] || "",
            by: podcastAlbum.trailer.by?.[selectedLanguage] || "",
            trailerDuration:
              podcastAlbum.trailer.trailerDuration?.[selectedLanguage] || "",
          };
        }

        if (podcastAlbum.web) {
          formattedData.web = {
            ...podcastAlbum.web,
            title: podcastAlbum.web.title?.[selectedLanguage] || "",
            description: podcastAlbum.web.description?.[selectedLanguage] || "",
            shortDescription:
              podcastAlbum.web.shortDescription?.[selectedLanguage] || "",
          };
        }

        if (podcastAlbum.app) {
          formattedData.app = {
            ...podcastAlbum.app,
            title: podcastAlbum.app.title?.[selectedLanguage] || "",
            description: podcastAlbum.app.description?.[selectedLanguage] || "",
            shortDescription:
              podcastAlbum.app.shortDescription?.[selectedLanguage] || "",
          };
        }

        return formattedData;
      }
    );

    // Merge the two lists and sort by sequence
    let mergedList;
    if (sortvalue.sequence) {
      mergedList = [...formattedWisdomList, ...formattedPodcastAlbumList].sort(
        (a, b) => a.sequence - b.sequence
      );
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
  }
);

// Controller To Get the SingleWisdom List
const getSingleWisdomListBasedOnSlug = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const type = req.query.type ?? "web";
    const slug = req.params.wisdomListSlug;
    const contentType = req.query.contentType ?? "general";
    const selectedLanguage = req.query.selectedLanguage ?? "en";

    let response = null;
    let pageType = null;
    let formattedArticleList = [];
    let formattedRelatedList = [];
    let existingCategory = await WisdomCategory.findOne({
      slug: slug,
      active: true,
      [`${type}.active`]: true,
    });

    if (existingCategory) {
      pageType = "category";
      // Only call getFullS3Url if the image exists
      existingCategory.banner_image = existingCategory.banner_image
        ? await getFullS3Url(existingCategory.banner_image)
        : null;

      existingCategory.thumbnail_image = existingCategory.thumbnail_image
        ? await getFullS3Url(existingCategory.thumbnail_image)
        : null;

      existingCategory.logo_image = existingCategory.logo_image
        ? await getFullS3Url(existingCategory.logo_image)
        : null;

      const formattedData = { ...existingCategory._doc };
      if (type === "web") {
        delete formattedData.app;
        if (formattedData?.web) {
          formattedData.web.title =
            formattedData?.web?.title?.[selectedLanguage];
          formattedData.web.description =
            formattedData?.web?.description?.[selectedLanguage];
          formattedData.web.shortDescription =
            formattedData?.web?.shortDescription?.[selectedLanguage];
          formattedData.web.bottomDescription =
            formattedData?.web?.bottomDescription?.[selectedLanguage];
        }
      }
      if (type === "app") {
        delete formattedData.web;
        if (formattedData?.app) {
          formattedData.app.title =
            formattedData?.app?.title?.[selectedLanguage];
          formattedData.app.description =
            formattedData?.app?.description?.[selectedLanguage];
          formattedData.app.shortDescription =
            formattedData?.app?.shortDescription?.[selectedLanguage];
          formattedData.web.bottomDescription =
            formattedData?.web?.bottomDescription?.[selectedLanguage];
        }
      }

      response = formattedData;
    } else {
      const existingWisdomList = await WisdomList.findOne({
        slug: slug,
        active: true,
        [`${type}.active`]: true,
      })
        .populate({
          path: "categories",
        })
        .populate({
          path: "tags",
        })
        .lean();

      if (!existingWisdomList) {
        return next(
          new ErrorHandler("Wisdom List Doesn't Exist or Found", 404)
        );
      }

      // Extract tag IDs from the existing wisdom list
      const tagIds = existingWisdomList.tags.map((tag) => tag._id);
      // Extract active content types (audio, video, article)
      const activeContentTypes = Object.entries(
        existingWisdomList.general_prayer_content_type
      )
        .filter(([key, value]) => value === true)
        .map(([key]) => key);

      pageType = "wisdomPage";
      // Only call getFullS3Url if the value exists
      existingWisdomList.banner_image = existingWisdomList.banner_image
        ? await getFullS3Url(existingWisdomList.banner_image)
        : null;

      existingWisdomList.thumbnail_image = existingWisdomList.thumbnail_image
        ? await getFullS3Url(existingWisdomList.thumbnail_image)
        : null;

      if (existingWisdomList.general_prayer_content) {
        const { article, video, audio } =
          existingWisdomList.general_prayer_content;

        if (article) {
          article.banner_image = article.banner_image
            ? await getFullS3Url(article.banner_image)
            : null;

          article.thumbnail_image = article.thumbnail_image
            ? await getFullS3Url(article.thumbnail_image)
            : null;
        }

        if (video) {
          video.banner_image = video.banner_image
            ? await getFullS3Url(video.banner_image)
            : null;

          video.thumbnail_image = video.thumbnail_image
            ? await getFullS3Url(video.thumbnail_image)
            : null;
        }

        if (audio) {
          audio.banner_image = audio.banner_image
            ? await getFullS3Url(audio.banner_image)
            : null;

          audio.thumbnail_image = audio.thumbnail_image
            ? await getFullS3Url(audio.thumbnail_image)
            : null;

          audio.audiofile = audio.audiofile
            ? await getFullS3Url(audio.audiofile)
            : null;
        }
      }
      let formattedData = { ...existingWisdomList };
      if (type === "web") {
        delete formattedData.app;
        if (formattedData.web) {
          if (formattedData.web.general_prayer) {
            formattedData.web.general_prayer.title =
              formattedData.web.general_prayer.title?.[selectedLanguage] || "";
            formattedData.web.general_prayer.description =
              formattedData.web.general_prayer.description?.[
              selectedLanguage
              ] || "";
            formattedData.web.general_prayer.shortDescription =
              formattedData.web.general_prayer.shortDescription?.[
              selectedLanguage
              ] || "";
          }
          if (formattedData.web.quotes) {
            formattedData.web.quotes.by =
              formattedData.web.quotes.by?.[selectedLanguage] || "";
            formattedData.web.quotes.quote =
              formattedData.web.quotes.quote?.[selectedLanguage] || "";
          }
          if (formattedData.web.jaago) {
            formattedData.web.jaago.title =
              formattedData.web.jaago.title?.[selectedLanguage] || "";
            formattedData.web.jaago.shortDescription =
              formattedData.web.jaago.shortDescription?.[selectedLanguage] ||
              "";
          }
        }
      }
      if (type === "app") {
        delete formattedData.web;
        if (formattedData.app) {
          if (formattedData.app.general_prayer) {
            formattedData.app.general_prayer.title =
              formattedData.app.general_prayer.title?.[selectedLanguage] || "";
            formattedData.app.general_prayer.description =
              formattedData.app.general_prayer.description?.[
              selectedLanguage
              ] || "";
            formattedData.app.general_prayer.shortDescription =
              formattedData.app.general_prayer.shortDescription?.[
              selectedLanguage
              ] || "";
          }
          if (formattedData.app.quotes) {
            formattedData.app.quotes.by =
              formattedData.app.quotes.by?.[selectedLanguage] || "";
            formattedData.app.quotes.quote =
              formattedData.app.quotes.quote?.[selectedLanguage] || "";
          }
          if (formattedData.app.jaago) {
            formattedData.app.jaago.title =
              formattedData.app.jaago.title?.[selectedLanguage] || "";
            formattedData.app.jaago.shortDescription =
              formattedData.app.jaago.shortDescription?.[selectedLanguage] ||
              "";
          }
        }
      }

      // Updated the Tags Title Based on the Selected Language
      if (formattedData.tags.length) {
        formattedData.tags = formattedData.tags.map((tag) => ({
          ...tag,
          title: tag.title[selectedLanguage] || "",
        }));
      }

      // Latest Article List Fetching
      let latestArticleList = await WisdomList.find({
        active: true,
        [`${type}.active`]: true,
        [`general_prayer_content_type.article`]: true,
      })
        .sort({ _id: -1 })
        .limit(4)
        .populate({
          path: "categories",
          select: "name active web.active app.active",
        })
        .populate({ path: "tags" });
      // Validate the Each Category and Tags Status is True For Latest Article
      const filteredLatestArticleList = latestArticleList.filter(
        (latestArticle) => {
          const areAllCategoriesActive = latestArticle.categories.every(
            (cat) => cat.active && cat[type].active
          );
          const areAllTagsActive = latestArticle.tags.every(
            (tag) => tag.active
          );
          return areAllCategoriesActive && areAllTagsActive;
        }
      );

      if (filteredLatestArticleList.length > 0) {
        formattedArticleList = await Promise.all(
          filteredLatestArticleList.map(async (latestArticle) => {
            let formattedArticle = { ...latestArticle._doc };

            // Process thumbnail image if it exists
            formattedArticle.thumbnail_image = formattedArticle.thumbnail_image
              ? await getFullS3Url(formattedArticle.thumbnail_image)
              : null;

            if (formattedArticle.general_prayer_content?.article) {
              let articleContent =
                formattedArticle.general_prayer_content.article;
              articleContent.banner_image = articleContent.banner_image
                ? await getFullS3Url(articleContent.banner_image)
                : null;

              articleContent.thumbnail_image = articleContent.thumbnail_image
                ? await getFullS3Url(articleContent.thumbnail_image)
                : null;
            }

            // Handle web-specific properties
            if (type === "web") {
              delete formattedArticle.app;
              if (formattedArticle.web?.general_prayer) {
                let webGeneralPrayer = formattedArticle.web.general_prayer;
                webGeneralPrayer.title =
                  webGeneralPrayer.title?.[selectedLanguage] || "";
                webGeneralPrayer.description =
                  webGeneralPrayer.description?.[selectedLanguage] || "";
                webGeneralPrayer.shortDescription =
                  webGeneralPrayer.shortDescription?.[selectedLanguage] || "";
              }
            }

            // Handle app-specific properties
            if (type === "app") {
              delete formattedArticle.web;
              if (formattedArticle.app?.general_prayer) {
                let appGeneralPrayer = formattedArticle.app.general_prayer;
                appGeneralPrayer.title =
                  appGeneralPrayer.title?.[selectedLanguage] || "";
                appGeneralPrayer.description =
                  appGeneralPrayer.description?.[selectedLanguage] || "";
                appGeneralPrayer.shortDescription =
                  appGeneralPrayer.shortDescription?.[selectedLanguage] || "";
              }
            }

            return formattedArticle;
          })
        );
      }

      // Prepare query for related wisdom lists (EXCLUDE existingWisdomList)
      let relatedQuery = {
        active: true,
        [`${type}.active`]: true,
        tags: { $in: tagIds },
        content_type: contentType,
        _id: { $ne: existingWisdomList._id },
        $or: activeContentTypes.map((contentType) => ({
          [`general_prayer_content_type.${contentType}`]: true,
        })),
      };
      // Related Article List Fetching
      let relatedList = await WisdomList.find(relatedQuery)
        .sort({ _id: -1 })
        .limit(10)
        .populate({
          path: "categories",
          select: "name active web.active app.active",
        })
        .populate({ path: "tags" });
      // Validate the Each Category and Tags Status is True For Latest Article

      const formattedRelatedDataList = relatedList.filter((relatedData) => {
        const areAllCategoriesActive = relatedData.categories.every(
          (cat) => cat.active && cat[type].active
        );
        const areAllTagsActive = relatedData.tags.every((tag) => tag.active);
        return areAllCategoriesActive && areAllTagsActive;
      });

      if (formattedRelatedDataList.length > 0) {
        formattedRelatedList = await Promise.all(
          formattedRelatedDataList.map(async (relatedData) => {
            let formattedRelatedData = { ...relatedData._doc };

            // Validate and fetch S3 URL for thumbnail_image
            formattedRelatedData.thumbnail_image =
              formattedRelatedData.thumbnail_image
                ? await getFullS3Url(formattedRelatedData.thumbnail_image)
                : null;

            if (formattedRelatedData.general_prayer_content) {
              const { article, audio, video } =
                formattedRelatedData.general_prayer_content;

              // Fetch S3 URLs for media content
              for (let content of [article, audio, video]) {
                if (content) {
                  content.banner_image = content.banner_image
                    ? await getFullS3Url(content.banner_image)
                    : null;
                  content.thumbnail_image = content.thumbnail_image
                    ? await getFullS3Url(content.thumbnail_image)
                    : null;
                }
              }
            }

            // Handle web-specific properties
            if (type === "web") {
              delete formattedRelatedData.app;
              if (formattedRelatedData.web?.general_prayer) {
                let webGeneralPrayer = formattedRelatedData.web.general_prayer;
                webGeneralPrayer.title =
                  webGeneralPrayer.title?.[selectedLanguage] || "";
                webGeneralPrayer.description =
                  webGeneralPrayer.description?.[selectedLanguage] || "";
                webGeneralPrayer.shortDescription =
                  webGeneralPrayer.shortDescription?.[selectedLanguage] || "";
              }
            }

            // Handle app-specific properties
            if (type === "app") {
              delete formattedRelatedData.web;
              if (formattedRelatedData.app?.general_prayer) {
                let appGeneralPrayer = formattedRelatedData.app.general_prayer;
                appGeneralPrayer.title =
                  appGeneralPrayer.title?.[selectedLanguage] || "";
                appGeneralPrayer.description =
                  appGeneralPrayer.description?.[selectedLanguage] || "";
                appGeneralPrayer.shortDescription =
                  appGeneralPrayer.shortDescription?.[selectedLanguage] || "";
              }
            }

            return formattedRelatedData;
          })
        );
      }

      response = formattedData;
    }

    res.status(200).json({
      success: true,
      message: "Wisdom Data is Fetched Successfully",
      wisdomData: response,
      latestData: formattedArticleList,
      relatedData: formattedRelatedList,
      pageType: pageType,
    });
  }
);

const getSingleWisdomCategoryTypeData = catchAsyncErrors(
  async (req, res, next) => {
    const type = req.query.type ?? "web";
    const categoryId = req.params.categoryId;

    const wisdomListHavingCategory = await WisdomList.find({
      categories: { $in: categoryId },
      active: true,
      [`${type}.active`]: true,
    });
    const podcastListHavingCategory = await WisdomPodcastAlbumList.find({
      categories: { $in: categoryId },
      active: true,
      [`${type}.active`]: true,
    }).countDocuments();

    let contentCounts = {
      article: 0,
      audio: 0,
      video: 0,
      podcast: podcastListHavingCategory,
      prayer: 0,
    };

    wisdomListHavingCategory.forEach((item) => {
      if (item?.general_prayer_content_type) {
        if (item?.general_prayer_content_type?.article) contentCounts.article++;
        if (item?.general_prayer_content_type?.audio) contentCounts.audio++;
        if (item?.general_prayer_content_type?.video) contentCounts.video++;
      }

      if (item?.content_type === "prayer") {
        contentCounts.prayer++;
      }
    });

    res.status(200).json({
      success: true,
      message: "Wisdom Category Content Count is Fetched SuccessFully",
      contentCounts,
    });
  }
);

module.exports = {
  createWisdomList,
  getWisdomList,
  getSingleWisdomList,
  updateWisdomList,
  getAllWisdomPodcastAlbumList,
  getSingleWisdomListBasedOnSlug,
  getSingleWisdomCategoryTypeData,
};
