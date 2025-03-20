const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const WisdomPodcastEpisodeList = require("../../models/wisdom/wisdomPodcastAlbumEpisode");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");

// Wisdom Podcast Episode List API's
const createWisdomPodcastEpisodeList = catchAsyncErrors(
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
      duration,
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
        episodeLogoImgURL = episodeLogo_image[0]?.key;
      }
      if (banner_image) {
        bannerImgURL = banner_image[0]?.key;
      }
      if (thumbnail_image) {
        thumbnailImgURL = thumbnail_image[0]?.key;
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
      duration: duration && JSON.parse(duration),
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
const getWisdomPodcastEpisodeList = catchAsyncErrors(
  async (req, res, next) => {
    const url = req.protocol + "://" + req.get("host");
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

    let wisdomPodcastEpisodeList;
    if (req.query.exportData === "true") {
      wisdomPodcastEpisodeList = await WisdomPodcastEpisodeList.find(query).sort({ createdAt: -1 });
    } else {
      wisdomPodcastEpisodeList = await WisdomPodcastEpisodeList.find(query).populate({ path: "tags" }).populate({ path: "categories" })
        .limit(limit)
        .skip(skip).sort({ createdAt: -1 });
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
const getSingleWisdomPodcastEpisode = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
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


    if (!existingWisdomPodcastEpisode) {
      return new ErrorHandler(
        "Wisdom Podcast Episode List Doesn't Existing or Found",
        404
      );
    }

    // Episode Content Full URL Generate
    if (existingWisdomPodcastEpisode?.episodeContent?.audio?.audiofile) {
      existingWisdomPodcastEpisode.episodeContent.audio.audiofile = await getFullS3Url(existingWisdomPodcastEpisode?.episodeContent?.audio?.audiofile)
    }

    if (existingWisdomPodcastEpisode) {
      existingWisdomPodcastEpisode.banner_image
        ? (existingWisdomPodcastEpisode.banner_image = await getFullS3Url(existingWisdomPodcastEpisode?.banner_image))
        : existingWisdomPodcastEpisode?.banner_image;
      existingWisdomPodcastEpisode.episodeLogo_image
        ? (existingWisdomPodcastEpisode.episodeLogo_image = await getFullS3Url(existingWisdomPodcastEpisode?.episodeLogo_image))
        : existingWisdomPodcastEpisode?.episodeLogo_image;
      existingWisdomPodcastEpisode.thumbnail_image
        ? (existingWisdomPodcastEpisode.thumbnail_image = await getFullS3Url(existingWisdomPodcastEpisode?.thumbnail_image))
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
const updateWisdomPodcastEpisode = catchAsyncErrors(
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
      duration,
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
    if (duration) existingWisdomPodcastEpisode.duration = JSON.parse(duration);
    if (web) existingWisdomPodcastEpisode.web = JSON.parse(web);
    if (app) existingWisdomPodcastEpisode.app = JSON.parse(app);

    if (req.files) {
      const { thumbnail_image, banner_image, episodeLogo_image } = req.files;
      if (thumbnail_image) {
        existingWisdomPodcastEpisode.thumbnail_image = thumbnail_image[0]?.key;
      }
      if (banner_image) {
        existingWisdomPodcastEpisode.banner_image = banner_image[0]?.key;
      }
      if (episodeLogo_image) {
        existingWisdomPodcastEpisode.episodeLogo_image = episodeLogo_image[0]?.key;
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

module.exports = {
  createWisdomPodcastEpisodeList,
  getWisdomPodcastEpisodeList,
  getSingleWisdomPodcastEpisode,
  updateWisdomPodcastEpisode,
}