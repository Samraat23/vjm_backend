
const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const WisdomPodcastAlbumList = require("../../models/wisdom/wisdomPodcastAlbum");
const ErrorHandler = require("../../utils/errorHandler");


// Wisdom Podcast Album API's
exports.createWisdomPodcastAlbumList = catchAsyncErrors(
  async (req, res, next) => {
    let {
      title,
      shortDescription,
      slug,
      tags,
      categories,
      prefered_language,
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
      prefered_language: prefered_language,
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
    prefered_language,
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
  if (prefered_language) existingWisdomPodcastAlbum.prefered_language = prefered_language;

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