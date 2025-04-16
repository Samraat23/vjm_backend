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
      customCode_Header,
      duration,
      web,
      app,
    } = req.body;

    if (tags !== undefined) {
      tags = tags ? tags.split(",").filter(Boolean) : [];
    }

    if (categories !== undefined) {
      categories = categories ? categories.split(",").filter(Boolean) : [];
    }

    let episodeLogoImgURL, bannerImgURL, thumbnailImgURL, seoImgURL, mobBannerImgURL;
    if (req.files) {
      const { episodeLogo_image, banner_image, thumbnail_image, seo_image, mob_banner_image } = req.files;

      if (episodeLogo_image) {
        episodeLogoImgURL = episodeLogo_image[0]?.key;
      }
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

    const existingWisdomPodcastEpisode = await WisdomPodcastEpisodeList.findOne({
      title: title,
      slug: slug,
    });
    if (existingWisdomPodcastEpisode) {
      return next(
        new ErrorHandler(
          "Wisdom Podcast Episode already exists with the provided title or slug"
        )
      );
    }

    const wisdomPodcastEpisode = await WisdomPodcastEpisodeList.create({
      title,
      shortDescription,
      slug,
      tags,
      parentAlbum,
      categories,
      prefered_language,
      content_type: content_type && JSON.parse(content_type),
      episodeContent: episodeContent && JSON.parse(episodeContent),
      metaTitle,
      metaDescription,
      metaKeywords,
      customCode_Header,
      seo_image: seoImgURL,
      mob_banner_image: mobBannerImgURL,
      duration: duration && JSON.parse(duration),
      web: web && JSON.parse(web),
      app: app && JSON.parse(app),
      episodeLogo_image: episodeLogoImgURL,
      banner_image: bannerImgURL,
      thumbnail_image: thumbnailImgURL,
      sequence,
    });

    res.status(200).json({
      success: true,
      wisdomPodcastEpisode,
      message: "Wisdom Podcast Episode created successfully",
    });
  }
);

// Controller To Get Wisdom Podcast Episode List
const getWisdomPodcastEpisodeList = catchAsyncErrors(
  async (req, res, next) => {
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
      wisdomPodcastEpisodeList = await WisdomPodcastEpisodeList.find(query)
        .populate({ path: "tags" })
        .populate({ path: "categories" })
        .limit(limit)
        .skip(skip)
        .sort({ createdAt: -1 });
    }
    const totalCount = await WisdomPodcastEpisodeList.find(query).countDocuments();

    if (!wisdomPodcastEpisodeList) {
      return next(new ErrorHandler("No Wisdom Podcast Episodes found", 400));
    }

    res.status(200).json({
      success: true,
      message: "All Wisdom Podcast Episodes fetched successfully",
      wisdomPodcastEpisodeList,
      currentPage: page,
      limit,
      skip,
      totalPage: Math.ceil(totalCount / limit),
      totalWisdomPodcastEpisode: totalCount,
    });
  }
);

// Controller To Get the Single Wisdom Podcast Episode
const getSingleWisdomPodcastEpisode = catchAsyncErrors(
  async (req, res, next) => {
    const episodeId = req.params.episodeId;

    const existingWisdomPodcastEpisode = await WisdomPodcastEpisodeList.findById(episodeId)
      .populate({ path: "tags" })
      .populate({ path: "categories" })
      .lean();

    if (!existingWisdomPodcastEpisode) {
      return next(new ErrorHandler("Wisdom Podcast Episode not found", 404));
    }

    // Generate full URLs for media files
    if (existingWisdomPodcastEpisode?.episodeContent?.audio?.audiofile) {
      existingWisdomPodcastEpisode.episodeContent.audio.audiofile = await getFullS3Url(
        existingWisdomPodcastEpisode.episodeContent.audio.audiofile
      );
    }

    const mediaFields = ["banner_image", "episodeLogo_image", "thumbnail_image", "seo_image", "mob_banner_image"];
    for (const field of mediaFields) {
      if (existingWisdomPodcastEpisode[field]) {
        existingWisdomPodcastEpisode[field] = await getFullS3Url(existingWisdomPodcastEpisode[field]);
      }
    }

    res.status(200).json({
      success: true,
      message: "Wisdom Podcast Episode fetched successfully",
      listData: existingWisdomPodcastEpisode,
    });
  }
);

// Controller To Update Wisdom Podcast Episode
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
      customCode_Header,
      duration,
      web,
      app,
    } = req.body;

    if (tags !== undefined) {
      tags = tags ? tags.split(",").filter(Boolean) : [];
    }

    if (categories !== undefined) {
      categories = categories ? categories.split(",").filter(Boolean) : [];
    }

    const existingWisdomPodcastEpisode = await WisdomPodcastEpisodeList.findById(episodeId);
    if (!existingWisdomPodcastEpisode) {
      return next(new ErrorHandler("Wisdom Podcast Episode not found", 400));
    }

    // Update fields
    Object.assign(existingWisdomPodcastEpisode, {
      title,
      shortDescription,
      slug,
      sequence,
      parentAlbum,
      active,
      tags,
      categories,
      prefered_language,
      content_type: content_type && JSON.parse(content_type),
      episodeContent: episodeContent && JSON.parse(episodeContent),
      metaTitle,
      metaDescription,
      metaKeywords,
      customCode_Header,
      duration: duration && JSON.parse(duration),
      web: web && JSON.parse(web),
      app: app && JSON.parse(app),
    });

    if (req.files) {
      const { thumbnail_image, banner_image, episodeLogo_image, seo_image, mob_banner_image } = req.files;
      if (thumbnail_image) {
        existingWisdomPodcastEpisode.thumbnail_image = thumbnail_image[0]?.key;
      }
      if (banner_image) {
        existingWisdomPodcastEpisode.banner_image = banner_image[0]?.key;
      }
      if (episodeLogo_image) {
        existingWisdomPodcastEpisode.episodeLogo_image = episodeLogo_image[0]?.key;
      }
      if (seo_image) {
        existingWisdomPodcastEpisode.seo_image = seo_image[0]?.key;
      }
      if (mob_banner_image) {
        existingWisdomPodcastEpisode.mob_banner_image = mob_banner_image[0]?.key;
      }
    }

    await existingWisdomPodcastEpisode.save();

    res.status(200).json({
      success: true,
      message: "Wisdom Podcast Episode updated successfully",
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