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
    customCode_Header,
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

  let bannerImgURL, thumbnailImgURL, seoImgURL, mobBannerImgURL;
  if (req.files) {
    const { banner_image, thumbnail_image, seo_image, mob_banner_image } =
      req.files;

    if (banner_image) {
      bannerImgURL = banner_image[0]?.key;
    }
    if (thumbnail_image) {
      thumbnailImgURL = thumbnail_image[0]?.key;
    }
    if (seo_image) {
      seoImgURL = seo_image[0]?.key;
    }
    if (mob_banner_image) {
      mobBannerImgURL = mob_banner_image[0]?.key;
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
        "Wisdom List already exists with the provided title or slug.",
        400
      )
    );
  }

  const wisdomList = await WisdomList.create({
    title,
    shortDescription,
    slug,
    tags,
    categories,
    prefered_language,
    content_type,
    google_speech,
    prefered_content_type,
    general_prayer_content_type:
      general_prayer_content_type && JSON.parse(general_prayer_content_type),
    general_prayer_content:
      general_prayer_content && JSON.parse(general_prayer_content),
    jaago_content: jaago_content && JSON.parse(jaago_content),
    quotes_content,
    metaTitle,
    metaDescription,
    metaKeywords,
    customCode_Header,
    seo_image: seoImgURL,
    mob_banner_image: mobBannerImgURL,
    web: web && JSON.parse(web),
    app: app && JSON.parse(app),
    banner_image: bannerImgURL,
    thumbnail_image: thumbnailImgURL,
    sequence,
    createdAt: createdAt ? new Date(createdAt) : Date.now(),
  });

  res.status(200).json({
    success: true,
    wisdomList,
    message: "Wisdom List is created successfully",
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
    if(wisdomData?.seo_image){
      wisdomData.seo_image = await getFullS3Url(wisdomData.seo_imag);
    }
    if(wisdomData?.mob_banner_image){
      wisdomData.mob_banner_image = await getFullS3Url(wisdomData.mob_banner_imag);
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

  // Fetch S3 URLs for images if they exist
  existingWisdomList.banner_image = existingWisdomList.banner_image
    ? await getFullS3Url(existingWisdomList.banner_image)
    : null;

  existingWisdomList.thumbnail_image = existingWisdomList.thumbnail_image
    ? await getFullS3Url(existingWisdomList.thumbnail_image)
    : null;

  existingWisdomList.seo_image = existingWisdomList.seo_image
    ? await getFullS3Url(existingWisdomList.seo_image)
    : null;

  existingWisdomList.mob_banner_image = existingWisdomList.mob_banner_image
    ? await getFullS3Url(existingWisdomList.mob_banner_image)
    : null;

  // Process general_prayer_content
  if (existingWisdomList.general_prayer_content) {
    const { article, video, audio } = existingWisdomList.general_prayer_content;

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

      video.video_link = video.video_link
        ? await getFullS3Url(video.video_link)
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

  // Process jaago_content
  if (existingWisdomList.jaago_content) {
    existingWisdomList.jaago_content.banner_image =
      existingWisdomList.jaago_content.banner_image
        ? await getFullS3Url(existingWisdomList.jaago_content.banner_image)
        : null;

    existingWisdomList.jaago_content.thumbnail_image =
      existingWisdomList.jaago_content.thumbnail_image
        ? await getFullS3Url(existingWisdomList.jaago_content.thumbnail_image)
        : null;

    existingWisdomList.jaago_content.jaago_link =
      existingWisdomList.jaago_content.jaago_link
        ? await getFullS3Url(existingWisdomList.jaago_content.jaago_link)
        : null;
  }

  // Process web quotes
  if (existingWisdomList.web?.quotes?.quote_image) {
    existingWisdomList.web.quotes.quote_image.en =
      existingWisdomList.web.quotes.quote_image.en
        ? await getFullS3Url(existingWisdomList.web.quotes.quote_image.en)
        : null;

    existingWisdomList.web.quotes.quote_image.hi =
      existingWisdomList.web.quotes.quote_image.hi
        ? await getFullS3Url(existingWisdomList.web.quotes.quote_image.hi)
        : null;
  }

  // Process app quotes
  if (existingWisdomList.app?.quotes?.quote_image) {
    existingWisdomList.app.quotes.quote_image.en =
      existingWisdomList.app.quotes.quote_image.en
        ? await getFullS3Url(existingWisdomList.app.quotes.quote_image.en)
        : null;

    existingWisdomList.app.quotes.quote_image.hi =
      existingWisdomList.app.quotes.quote_image.hi
        ? await getFullS3Url(existingWisdomList.app.quotes.quote_image.hi)
        : null;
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
    customCode_Header,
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

  // Check if the Slug already exists in the Wisdom Category
  const existingSlugs = await WisdomCategory.findOne({ slug });
  if (existingSlugs && existingSlugs._id.toString() !== listId) {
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
    if (jaago_content?.jaago_link) {
      jaago_content.jaago_link = cleanS3Path(jaago_content?.jaago_link);
    }
  }

  if (web) {
    web = JSON.parse(web);
    if (content_type === "quotes" && quotes_content === "image") {
      if (web.quotes?.quote_image) {
        web.quotes.quote_image.en = cleanS3Path(web.quotes.quote_image.en);
        web.quotes.quote_image.hi = cleanS3Path(web.quotes.quote_image.hi);
      }
    }
  }

  if (app) {
    app = JSON.parse(app);
    if (content_type === "quotes" && quotes_content === "image") {
      if (app.quotes?.quote_image) {
        app.quotes.quote_image.en = cleanS3Path(app.quotes.quote_image.en);
        app.quotes.quote_image.hi = cleanS3Path(app.quotes.quote_image.hi);
      }
    }
  }

  if (categories !== undefined) {
    categories = categories ? categories.split(",").filter(Boolean) : [];
  }

  if (tags !== undefined) {
    tags = tags ? tags.split(",").filter(Boolean) : [];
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
  if (customCode_Header)
    existingWisdomList.customCode_Header = customCode_Header;
  if (sequence) existingWisdomList.sequence = sequence;
  if (web) existingWisdomList.web = web;
  if (app) existingWisdomList.app = app;

  if (req.files) {
    const {
      thumbnail_image,
      banner_image,
      seo_image,
      mob_banner_image,
    } = req.files;
    if (thumbnail_image) {
      existingWisdomList.thumbnail_image = thumbnail_image[0]?.key;
    }
    if (banner_image) {
      existingWisdomList.banner_image = banner_image[0]?.key;
    }
    if (seo_image) {
      existingWisdomList.seo_image = seo_image[0]?.key;
    }
    if (mob_banner_image) {
      existingWisdomList.mob_banner_image = mob_banner_image[0]?.key;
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
      active: true,
      [`${type}.active`]: true,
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
          [`${type}.quotes.text.quote.${selectedLanguage}`]: {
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
      if (wisdomData?.seo_image) {
        wisdomData.seo_image = await getFullS3Url(wisdomData.seo_image);
      }
      if (wisdomData?.mob_banner_image) {
        wisdomData.mob_banner_image = await getFullS3Url(
          wisdomData.mob_banner_image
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

    // Adding URL to the Podcast Album Resources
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
    const type = req.query.type ?? "web";
    const slug = req.params.wisdomListSlug;
    const selectedLanguage = req.query.selectedLanguage ?? "en";

    let response = null;
    let pageType = null;

    // Check if the slug belongs to a category
    const existingCategory = await WisdomCategory.findOne({
      slug: slug,
      active: true,
      [`${type}.active`]: true,
    });

    if (existingCategory) {
      pageType = "category";

      // Fetch S3 URLs for category images
      existingCategory.banner_image = existingCategory.banner_image
        ? await getFullS3Url(existingCategory.banner_image)
        : null;
      existingCategory.thumbnail_image = existingCategory.thumbnail_image
        ? await getFullS3Url(existingCategory.thumbnail_image)
        : null;
      existingCategory.logo_image = existingCategory.logo_image
        ? await getFullS3Url(existingCategory.logo_image)
        : null;
      existingCategory.seo_image = existingCategory.seo_image
        ? await getFullS3Url(existingCategory.seo_image)
        : null;
      existingCategory.mob_banner_image = existingCategory.mob_banner_image
        ? await getFullS3Url(existingCategory.mob_banner_image)
        : null;

      // Format category data based on type
      const formattedCategory = { ...existingCategory._doc };
      if (type === "web") {
        delete formattedCategory.app;
        if (formattedCategory.web) {
          formattedCategory.web.title =
            formattedCategory.web.title?.[selectedLanguage] || "";
          formattedCategory.web.description =
            formattedCategory.web.description?.[selectedLanguage] || "";
          formattedCategory.web.shortDescription =
            formattedCategory.web.shortDescription?.[selectedLanguage] || "";
        }
      } else if (type === "app") {
        delete formattedCategory.web;
        if (formattedCategory.app) {
          formattedCategory.app.title =
            formattedCategory.app.title?.[selectedLanguage] || "";
          formattedCategory.app.description =
            formattedCategory.app.description?.[selectedLanguage] || "";
          formattedCategory.app.shortDescription =
            formattedCategory.app.shortDescription?.[selectedLanguage] || "";
        }
      }

      response = formattedCategory;
    } else {
      // Check if the slug belongs to a wisdom list
      const existingWisdomList = await WisdomList.findOne({
        slug: slug,
        active: true,
        [`${type}.active`]: true,
      })
        .populate("categories")
        .populate("tags")
        .lean();

      if (!existingWisdomList) {
        return next(
          new ErrorHandler("Wisdom List Doesn't Exist or Found", 404)
        );
      }

      pageType = "wisdomPage";

      // Fetch S3 URLs for wisdom list images
      existingWisdomList.banner_image = existingWisdomList.banner_image
        ? await getFullS3Url(existingWisdomList.banner_image)
        : null;
      existingWisdomList.thumbnail_image = existingWisdomList.thumbnail_image
        ? await getFullS3Url(existingWisdomList.thumbnail_image)
        : null;
      existingWisdomList.seo_image = existingWisdomList.seo_image
        ? await getFullS3Url(existingWisdomList.seo_image)
        : null;
      existingWisdomList.mob_banner_image = existingWisdomList.mob_banner_image
        ? await getFullS3Url(existingWisdomList.mob_banner_image)
        : null;

      // Process general_prayer_content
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
          video.video_link = video.video_link
            ? await getFullS3Url(video.video_link)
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

      // Process jaago_content
      if (existingWisdomList.jaago_content) {
        existingWisdomList.jaago_content.banner_image =
          existingWisdomList.jaago_content.banner_image
            ? await getFullS3Url(existingWisdomList.jaago_content.banner_image)
            : null;
        existingWisdomList.jaago_content.thumbnail_image =
          existingWisdomList.jaago_content.thumbnail_image
            ? await getFullS3Url(
                existingWisdomList.jaago_content.thumbnail_image
              )
            : null;
        existingWisdomList.jaago_content.jaago_link =
          existingWisdomList.jaago_content.jaago_link
            ? await getFullS3Url(existingWisdomList.jaago_content.jaago_link)
            : null;
      }

      // Format wisdom list data based on type
      const formattedWisdomList = { ...existingWisdomList };
      if (type === "web") {
        delete formattedWisdomList.app;
        if (formattedWisdomList.web) {
          if (formattedWisdomList.web.general_prayer) {
            formattedWisdomList.web.general_prayer.title =
              formattedWisdomList.web.general_prayer.title?.[
                selectedLanguage
              ] || "";
            formattedWisdomList.web.general_prayer.description =
              formattedWisdomList.web.general_prayer.description?.[
                selectedLanguage
              ] || "";
            formattedWisdomList.web.general_prayer.shortDescription =
              formattedWisdomList.web.general_prayer.shortDescription?.[
                selectedLanguage
              ] || "";
          }
          if (formattedWisdomList.web.quotes) {
            formattedWisdomList.web.quotes.text.by =
              formattedWisdomList.web.quotes.text.by?.[selectedLanguage] || "";
            formattedWisdomList.web.quotes.text.quote =
              formattedWisdomList.web.quotes.text.quote?.[selectedLanguage] ||
              "";
          }
          if (formattedWisdomList.web.jaago) {
            formattedWisdomList.web.jaago.title =
              formattedWisdomList.web.jaago.title?.[selectedLanguage] || "";
            formattedWisdomList.web.jaago.shortDescription =
              formattedWisdomList.web.jaago.shortDescription?.[
                selectedLanguage
              ] || "";
          }
        }
      } else if (type === "app") {
        delete formattedWisdomList.web;
        if (formattedWisdomList.app) {
          if (formattedWisdomList.app.general_prayer) {
            formattedWisdomList.app.general_prayer.title =
              formattedWisdomList.app.general_prayer.title?.[
                selectedLanguage
              ] || "";
            formattedWisdomList.app.general_prayer.description =
              formattedWisdomList.app.general_prayer.description?.[
                selectedLanguage
              ] || "";
            formattedWisdomList.app.general_prayer.shortDescription =
              formattedWisdomList.app.general_prayer.shortDescription?.[
                selectedLanguage
              ] || "";
          }
          if (formattedWisdomList.app.quotes) {
            formattedWisdomList.app.quotes.text.by =
              formattedWisdomList.app.quotes.text.by?.[selectedLanguage] || "";
            formattedWisdomList.app.quotes.text.quote =
              formattedWisdomList.app.quotes.text.quote?.[selectedLanguage] ||
              "";
          }
          if (formattedWisdomList.app.jaago) {
            formattedWisdomList.app.jaago.title =
              formattedWisdomList.app.jaago.title?.[selectedLanguage] || "";
            formattedWisdomList.app.jaago.shortDescription =
              formattedWisdomList.app.jaago.shortDescription?.[
                selectedLanguage
              ] || "";
          }
        }
      }

      response = formattedWisdomList;
    }

    res.status(200).json({
      success: true,
      message: "Wisdom Data is Fetched Successfully",
      wisdomData: response,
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
