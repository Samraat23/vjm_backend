const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const WisdomPodcastAlbumList = require("../../models/wisdom/wisdomPodcastAlbum");
const WisdomPodcastEpisodeList = require("../../models/wisdom/wisdomPodcastAlbumEpisode");
const { generateImageUrl } = require("../../utils/configUtils/generateFullURL");
const ErrorHandler = require("../../utils/errorHandler");
const { getFullS3Url } = require("../../utils/generateS3FullURL");

// Wisdom Podcast Album API's
const createWisdomPodcastAlbumList = catchAsyncErrors(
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
      customCode_Header,
      web,
      app,
      trailer,
    } = req.body;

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
    let seoImageURL;
    let trailerThumbnailImgURL;
    if (req.files) {
      const {
        desk_banner_image,
        mob_banner_image,
        thumbnail_image,
        trailer_thumbnail_image,
        seo_image
      } = req.files;

      if (desk_banner_image) {
        deskBannerImgURL = desk_banner_image[0]?.key;
      }
      if (mob_banner_image) {
        mobBannerImgURL = mob_banner_image[0]?.key;
      }
      if (thumbnail_image) {
        thumbnailImgURL = thumbnail_image[0]?.key;
      }
      if (trailer_thumbnail_image) {
        trailerThumbnailImgURL = trailer_thumbnail_image[0]?.key;
      }
      if (seo_image) {
        seoImageURL = seo_image[0]?.key;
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
      customCode_Header: customCode_Header,
      seo_image: seoImageURL,
    });

    res.status(200).json({
      success: true,
      wisdomPodcastAlbumList,
      message: "Wisdom Podcast Album List is Created Successfully",
    });
  }
);

// Controller To Get Wisdom Podcast Album List
const getWisdomPodcastAlbumList = catchAsyncErrors(async (req, res, next) => {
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
      wisdomPodcastAlbum.desk_banner_image = await getFullS3Url(
        wisdomPodcastAlbum.desk_banner_image
      );
    }
    if (wisdomPodcastAlbum.mob_banner_image) {
      wisdomPodcastAlbum.mob_banner_image = await getFullS3Url(
        wisdomPodcastAlbum.mob_banner_image
      );
    }
    if (wisdomPodcastAlbum.thumbnail_image) {
      wisdomPodcastAlbum.thumbnail_image = await getFullS3Url(
        wisdomPodcastAlbum.thumbnail_image
      );
    }
    if (wisdomPodcastAlbum.trailer_thumbnail_image) {
      wisdomPodcastAlbum.trailer_thumbnail_image = await getFullS3Url(
        wisdomPodcastAlbum.trailer_thumbnail_image
      );
    }
    if (wisdomPodcastAlbum.seo_image) {
      wisdomPodcastAlbum.seo_image = await getFullS3Url(
        wisdomPodcastAlbum.seo_image
      );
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
const getSingleWisdomPodcastAlbum = catchAsyncErrors(async (req, res, next) => {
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
      ? (existingWisdomPodcastAlbum.desk_banner_image = await getFullS3Url(
          existingWisdomPodcastAlbum?.desk_banner_image
        ))
      : existingWisdomPodcastAlbum?.desk_banner_image;
    existingWisdomPodcastAlbum.mob_banner_image
      ? (existingWisdomPodcastAlbum.mob_banner_image = await getFullS3Url(
          existingWisdomPodcastAlbum?.mob_banner_image
        ))
      : existingWisdomPodcastAlbum?.mob_banner_image;
    existingWisdomPodcastAlbum.thumbnail_image
      ? (existingWisdomPodcastAlbum.thumbnail_image = await getFullS3Url(
          existingWisdomPodcastAlbum?.thumbnail_image
        ))
      : existingWisdomPodcastAlbum?.thumbnail_image;
    existingWisdomPodcastAlbum.trailer_thumbnail_image
      ? (existingWisdomPodcastAlbum.trailer_thumbnail_image =
          await getFullS3Url(
            existingWisdomPodcastAlbum?.trailer_thumbnail_image
          ))
      : existingWisdomPodcastAlbum?.trailer_thumbnail_image;

    existingWisdomPodcastAlbum.seo_image
      ? (existingWisdomPodcastAlbum.seo_image = await getFullS3Url(
          existingWisdomPodcastAlbum?.seo_image
        ))
      : existingWisdomPodcastAlbum?.seo_image;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Podcast Album is Fetched Successfully",
    wisdomPodcastAlbumData: existingWisdomPodcastAlbum,
  });
});

//Controller To Update Wisdom Podcast Album
const updateWisdomPodcastAlbum = catchAsyncErrors(async (req, res, next) => {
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
    customCode_Header,
    web,
    app,
    active,
  } = req.body;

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
  if (customCode_Header) existingWisdomPodcastAlbum.customCode_Header = customCode_Header;
  if (tags) existingWisdomPodcastAlbum.tags = tags;
  if (categories) existingWisdomPodcastAlbum.categories = categories;
  if (sequence) existingWisdomPodcastAlbum.sequence = sequence;
  if (trailer) existingWisdomPodcastAlbum.trailer = JSON.parse(trailer);
  if (web) existingWisdomPodcastAlbum.web = JSON.parse(web);
  if (app) existingWisdomPodcastAlbum.app = JSON.parse(app);
  if (prefered_language)
    existingWisdomPodcastAlbum.prefered_language = prefered_language;

  if (req.files) {
    const {
      thumbnail_image,
      desk_banner_image,
      mob_banner_image,
      trailer_thumbnail_image,
      seo_image
    } = req.files;
    if (thumbnail_image) {
      existingWisdomPodcastAlbum.thumbnail_image = thumbnail_image[0]?.key;
    }
    if (desk_banner_image) {
      existingWisdomPodcastAlbum.desk_banner_image = desk_banner_image[0]?.key;
    }
    if (mob_banner_image) {
      existingWisdomPodcastAlbum.mob_banner_image = mob_banner_image[0]?.key;
    }
    if (trailer_thumbnail_image) {
      existingWisdomPodcastAlbum.trailer_thumbnail_image =
        trailer_thumbnail_image[0]?.key;
    }
    if (seo_image) {
      existingWisdomPodcastAlbum.seo_image = seo_image[0]?.key;
    }
  }

  await existingWisdomPodcastAlbum.save();

  res.status(200).json({
    success: true,
    message: "Wisdom Podcast Album is Updated Successfully",
    existingWisdomPodcastAlbum,
  });
});

// Controller To Get Wisdom Podcast Album List for User
const getWisdomPodcastAlbumListForUser = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 3;
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const type = req.query.type ?? "web";

    const skip = (page - 1) * limit;

    let query = { active: true, [`${type}.active`]: true };

    if (req.query.categoryId) {
      query.categories = req.query.categoryId;
    }

    if (req.query.language) {
      query.prefered_language = req.query.language;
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

    let wisdomPodcastAlbumList = await WisdomPodcastAlbumList.find(query)
      .populate({
        path: "categories",
      })
      .populate({
        path: "tags",
      })
      .limit(limit)
      .skip(skip)
      .sort(sortvalue);

    const totalCount = await WisdomPodcastAlbumList.find(
      query
    ).countDocuments();

    if (!wisdomPodcastAlbumList) {
      return next(
        new ErrorHandler(
          "No Wisdom Podcast Album List are Found to Fetched",
          400
        )
      );
    }

    // Validate the Each Category and Tags Status is True For Wisdom
    const filteredPodcastAlbumList = wisdomPodcastAlbumList.filter(
      (podcastAlbum) => {
        const areAllCategoriesActive = podcastAlbum.categories.every(
          (cat) => cat.active
        );
        const areAllTagsActive = podcastAlbum.tags.every((tag) => tag.active);
        return areAllCategoriesActive && areAllTagsActive;
      }
    );

    const formattedPodcastAlbumList = await Promise.all(
      filteredPodcastAlbumList.map(async (podcastAlbumData) => {
        const formattedData = { ...podcastAlbumData._doc };

        if (formattedData.trailer) {
          formattedData.trailer.by =
            formattedData.trailer.by?.[selectedLanguage] || "";
          formattedData.trailer.title =
            formattedData.trailer.title?.[selectedLanguage] || "";
          formattedData.trailer.shortDescription =
            formattedData.trailer.shortDescription?.[selectedLanguage] || "";
          formattedData.trailer.trailerDuration =
            formattedData.trailer.trailerDuration?.[selectedLanguage] || "";
        }

        if (type === "web") {
          delete formattedData.app;
          if (podcastAlbumData.web) {
            if (podcastAlbumData.web) {
              formattedData.web.title =
                podcastAlbumData.web.title?.[selectedLanguage] || "";
              formattedData.web.description =
                podcastAlbumData.web.description?.[selectedLanguage] || "";
              formattedData.web.shortDescription =
                podcastAlbumData.web.shortDescription?.[selectedLanguage] || "";
            }
          }
        }
        if (type === "app") {
          delete formattedData.web;
          if (podcastAlbumData.app) {
            if (podcastAlbumData.app) {
              formattedData.app.title =
                podcastAlbumData.app.title?.[selectedLanguage] || "";
              formattedData.app.description =
                podcastAlbumData.app.description?.[selectedLanguage] || "";
              formattedData.app.shortDescription =
                podcastAlbumData.app.shortDescription?.[selectedLanguage] || "";
            }
          }
        }

        // Fetch 3 Latest Episodes for this Album
        const episodes = await WisdomPodcastEpisodeList.find({
          parentAlbum: podcastAlbumData._id,
          active: true,
          [`${type}.active`]: true,
        })
          .select(`${type} thumbnail_image sequence slug`)
          .sort({ sequence: 1 }) // Get newest episodes first
          .limit(3)
          .lean();

        const totalActiveEpisodes =
          await WisdomPodcastEpisodeList.countDocuments({
            parentAlbum: podcastAlbumData._id,
            active: true,
            [`${type}.active`]: true,
          });

        // Add Parent Album ID to Each Episode
        const formattedEpisodes = await Promise.all(
          episodes.map(async (episode) => ({
            _id: episode?._id,
            sequence: episode?.sequence,
            title: episode?.[type]?.title?.[selectedLanguage] || "",
            thumbnail_image:
              (await getFullS3Url(episode?.thumbnail_image)) || null,
            slug: episode?.slug,
          }))
        );

        // Add the `episodes` key to the album
        formattedData.episodeList = formattedEpisodes;
        formattedData.totalEpisodes = totalActiveEpisodes;

        return formattedData;
      })
    );

    for (let wisdomPodcastAlbum of formattedPodcastAlbumList) {
      if (wisdomPodcastAlbum.desk_banner_image) {
        wisdomPodcastAlbum.desk_banner_image = await getFullS3Url(
          wisdomPodcastAlbum.desk_banner_image
        );
      }
      if (wisdomPodcastAlbum.mob_banner_image) {
        wisdomPodcastAlbum.mob_banner_image = await getFullS3Url(
          wisdomPodcastAlbum.mob_banner_image
        );
      }
      if (wisdomPodcastAlbum.thumbnail_image) {
        wisdomPodcastAlbum.thumbnail_image = await getFullS3Url(
          wisdomPodcastAlbum.thumbnail_image
        );
      }
      if (wisdomPodcastAlbum.trailer_thumbnail_image) {
        wisdomPodcastAlbum.trailer_thumbnail_image = await getFullS3Url(
          wisdomPodcastAlbum.trailer_thumbnail_image
        );
      }
      if (wisdomPodcastAlbum.seo_image) {
        wisdomPodcastAlbum.seo_image = await getFullS3Url(
          wisdomPodcastAlbum.seo_image
        );
      }
    }

    res.status(200).json({
      success: true,
      message: "All Wisdom Podcast Album List is Fetched Successfully",
      wisdomPodcastAlbumList: formattedPodcastAlbumList,
      currentPage: page,
      limit: limit,
      skip: skip,
      totalPage: Math.ceil(totalCount / limit),
      totalWisdomPodcastAlbum: totalCount,
    });
  }
);

// Controller To Get the PodcastAlbum with Episode
const getSinglePodcastAlbumBasedOnSlug = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const type = req.query.type ?? "web";
    const slug = req.params.podcastAlbumSlug;
    const selectedLanguage = req.query.selectedLanguage ?? "en";

    let response = null;
    let morePodcastLikeList = [];
    let podcastAlbumList = await WisdomPodcastAlbumList.findOne({
      slug: slug,
      active: true,
    })
      .populate({ path: "tags" })
      .populate({ path: "categories" });

    let existingPodcastAlbum = null;
    // Validate the Each Category and Tags Status is True For Wisdom
    const areAllCategoriesActive = podcastAlbumList.categories.every(
      (cat) => cat.active
    );
    const areAllTagsActive = podcastAlbumList.tags.every((tag) => tag.active);
    existingPodcastAlbum =
      areAllCategoriesActive && areAllTagsActive ? podcastAlbumList : null;

    if (existingPodcastAlbum) {
      let podcastAlbumEpisodeList = await WisdomPodcastEpisodeList.find({
        parentAlbum: existingPodcastAlbum._id,
        active: true,
      }).sort({ sequence: 1 });

      if (podcastAlbumEpisodeList.length > 0) {
        podcastAlbumEpisodeList = await Promise.all(
          podcastAlbumEpisodeList.map(async (podcastEpisode) => {
            const formattedEpisode = { ...podcastEpisode._doc };
            if (type === "web") {
              delete formattedEpisode.app;
              formattedEpisode.duration =
                formattedEpisode.duration?.[selectedLanguage];
              if (formattedEpisode.web) {
                formattedEpisode.web.title =
                  formattedEpisode.web.title?.[selectedLanguage] || "";
                formattedEpisode.web.description =
                  formattedEpisode.web.description?.[selectedLanguage] || "";
                formattedEpisode.web.shortDescription =
                  formattedEpisode.web.shortDescription?.[selectedLanguage] ||
                  "";
              }
            }
            if (type === "app") {
              delete formattedEpisode.web;
              formattedEpisode.duration =
                formattedEpisode.duration?.[selectedLanguage];
              if (formattedEpisode.app) {
                formattedEpisode.app.title =
                  formattedEpisode.app.title?.[selectedLanguage] || "";
                formattedEpisode.app.description =
                  formattedEpisode.app.description?.[selectedLanguage] || "";
                formattedEpisode.app.shortDescription =
                  formattedEpisode.app.shortDescription?.[selectedLanguage] ||
                  "";
              }
            }

            // Update image URLs
            formattedEpisode.thumbnail_image = await getFullS3Url(
              formattedEpisode.thumbnail_image
            );
            formattedEpisode.episodeLogo_image = await getFullS3Url(
              formattedEpisode.episodeLogo_image
            );
            formattedEpisode.banner_image = await getFullS3Url(
              formattedEpisode.banner_image
            );
            formattedEpisode.mob_banner_image = await getFullS3Url(
              formattedEpisode.mob_banner_image
            );

            formattedEpisode.seo_image = await getFullS3Url(
              formattedEpisode.seo_image
            );
            

            if (formattedEpisode.episodeContent?.audio?.audiofile) {
              formattedEpisode.episodeContent.audio.audiofile =
                await getFullS3Url(
                  formattedEpisode.episodeContent.audio.audiofile
                );
            }

            return formattedEpisode;
          })
        );
      }

      existingPodcastAlbum.desk_banner_image = await getFullS3Url(
        existingPodcastAlbum.desk_banner_image
      );
      existingPodcastAlbum.mob_banner_image = await getFullS3Url(
        existingPodcastAlbum.mob_banner_image
      );
      existingPodcastAlbum.thumbnail_image = await getFullS3Url(
        existingPodcastAlbum.thumbnail_image
      );
      existingPodcastAlbum.trailer_thumbnail_image = await getFullS3Url(
        existingPodcastAlbum.trailer_thumbnail_image
      );
      existingPodcastAlbum.seo_image = await getFullS3Url(
        existingPodcastAlbum.seo_image
      );

      const formattedData = {
        ...existingPodcastAlbum._doc,
        episodeLists: podcastAlbumEpisodeList,
      };
      if (type === "web") {
        delete formattedData.app;
        if (formattedData.web) {
          formattedData.web.title =
            formattedData.web.title?.[selectedLanguage] || "";
          formattedData.web.description =
            formattedData.web.description?.[selectedLanguage] || "";
          formattedData.web.shortDescription =
            formattedData.web.shortDescription?.[selectedLanguage] || "";
        }
      }
      if (type === "app") {
        delete formattedData.web;
        if (formattedData.app) {
          formattedData.app.title =
            formattedData.app.title?.[selectedLanguage] || "";
          formattedData.app.description =
            formattedData.app.description?.[selectedLanguage] || "";
          formattedData.app.shortDescription =
            formattedData.app.shortDescription?.[selectedLanguage] || "";
        }
      }

      formattedData.trailer.title =
        formattedData.trailer.title?.[selectedLanguage] || "";
      formattedData.trailer.by =
        formattedData.trailer.by?.[selectedLanguage] || "";
      formattedData.trailer.shortDescription =
        formattedData.trailer.shortDescription?.[selectedLanguage] || "";
      formattedData.trailer.trailerDuration =
        formattedData.trailer.trailerDuration?.[selectedLanguage] || "";

      //Updated the tags based on the SelectedLanguage
      if (formattedData?.tags?.length) {
        formattedData.tags = formattedData.tags.map((tag) => ({
          ...tag._doc,
          title: tag.title?.[selectedLanguage] || "",
        }));
      }
      //Updated the categories based on the SelectedLanguage
      if (formattedData?.categories?.length) {
        formattedData.categories = formattedData.categories.map((cat) => {
          const catObj = cat.toObject ? cat.toObject() : cat;

          if (type === "web") {
            delete catObj.app;
          }
          if (type === "app") {
            delete catObj.web;
          }

          return {
            ...catObj,
            web:
              type === "web"
                ? {
                    ...catObj.web,
                    title: catObj.web?.title?.[selectedLanguage] || "",
                    description:
                      catObj.web?.description?.[selectedLanguage] || "",
                    shortDescription:
                      catObj.web?.shortDescription?.[selectedLanguage] || "",
                  }
                : catObj.web,
            app:
              type === "app"
                ? {
                    ...catObj.app,
                    title: catObj.app?.title?.[selectedLanguage] || "",
                    description:
                      catObj.app?.description?.[selectedLanguage] || "",
                    shortDescription:
                      catObj.app?.shortDescription?.[selectedLanguage] || "",
                  }
                : catObj.app,
          };
        });
      }

      response = formattedData;
    }

    // More Podcast Like This Section List
    const categoryIds = existingPodcastAlbum?.categories.map((cat) => cat._id);
    const tagIds = existingPodcastAlbum?.tags.map((tag) => tag._id);
    const morePodcastQuery = {
      active: true,
      [`${type}.active`]: true,
      _id: { $ne: existingPodcastAlbum?._id },
      $or: [{ categories: { $in: categoryIds } }, { tags: { $in: tagIds } }],
    };
    let existingPodcastLikeThis = await WisdomPodcastAlbumList.find(
      morePodcastQuery
    )
      .select(`title slug active ${type} thumbnail_image`)
      .limit(4);

    if (existingPodcastLikeThis) {
      morePodcastLikeList = await Promise.all(
        existingPodcastLikeThis.map(async (podcastAlbum) => {
          let formattedData = { ...podcastAlbum._doc };

          if (type === "web") {
            if (formattedData.web) {
              formattedData.web.title =
                formattedData.web.title?.[selectedLanguage] || "";
              formattedData.web.description =
                formattedData.web.description?.[selectedLanguage] || "";
              formattedData.web.shortDescription =
                formattedData.web.shortDescription?.[selectedLanguage] || "";
            }
          }
          if (type === "app") {
            if (formattedData.app) {
              formattedData.app.title =
                formattedData.app.title?.[selectedLanguage] || "";
              formattedData.app.description =
                formattedData.app.description?.[selectedLanguage] || "";
              formattedData.app.shortDescription =
                formattedData.app.shortDescription?.[selectedLanguage] || "";
            }
          }
          formattedData.thumbnail_image = formattedData?.thumbnail_image
            ? await getFullS3Url(formattedData?.thumbnail_image)
            : null;

          return formattedData;
        })
      );
    }

    res.status(200).json({
      success: true,
      message: "Wisdom Podcast Album is Fetched Successfully",
      albumData: response,
      moreAlbumData: morePodcastLikeList,
    });
  }
);

// Controller To Get the SingleWisdom Podcast Episode Based on Slug
const getSingleAlbumEpisodeBasedOnSlug = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const type = req.query.type ?? "web";
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const parentSlug = req.params.parentSlug;
    const episodeSlug = req.params.episodeSlug;

    let response = null;
    let morePodcastLikeList = [];
    let moreEpisodeList = [];
    //Existing Podcast Album

    const existingPodcastAlbum = await WisdomPodcastAlbumList.findOne({
      slug: parentSlug,
      active: true,
    });
    //Existing Podcast Episode
    const existingWisdomPodcastEpisode = await WisdomPodcastEpisodeList.findOne(
      { slug: episodeSlug, active: true, [`${type}.active`]: true }
    )
      .populate({
        path: "tags",
      })
      .populate({
        path: "categories",
      })
      .populate({
        path: "parentAlbum",
      });

    if (!existingWisdomPodcastEpisode) {
      return next(
        new ErrorHandler(
          "Wisdom Podcast Episode List Doesn't Existing or Found",
          404
        )
      );
    }

    if (existingWisdomPodcastEpisode) {
      const formattedData = { ...existingWisdomPodcastEpisode._doc };

      if (type === "web") {
        delete formattedData.app;
        if (formattedData.web) {
          formattedData.web.title =
            formattedData.web.title?.[selectedLanguage] || "";
          formattedData.web.description =
            formattedData.web.description?.[selectedLanguage] || "";
          formattedData.web.shortDescription =
            formattedData.web.shortDescription?.[selectedLanguage] || "";
        }
      }
      if (type === "app") {

        delete formattedData.web;
        if (formattedData.app) {
          formattedData.app.title =
            formattedData.app.title?.[selectedLanguage] || "";
          formattedData.app.description =
            formattedData.app.description?.[selectedLanguage] || "";
          formattedData.app.shortDescription =
            formattedData.app.shortDescription?.[selectedLanguage] || "";
        }
      }
      formattedData.banner_image
        ? (formattedData.banner_image = await getFullS3Url(
            formattedData?.banner_image
          ))
        : formattedData?.banner_image;
      formattedData.episodeLogo_image
        ? (formattedData.episodeLogo_image = await getFullS3Url(
            formattedData?.episodeLogo_image
          ))
        : formattedData?.episodeLogo_image;
      formattedData.thumbnail_image
        ? (formattedData.thumbnail_image = await getFullS3Url(
            formattedData?.thumbnail_image
          ))
        : formattedData?.thumbnail_image;

        formattedData.mob_banner_image
        ? (formattedData.mob_banner_image = await getFullS3Url(
            formattedData?.mob_banner_image
          ))
        : formattedData?.mob_banner_image;

        formattedData.seo_image
        ? (formattedData.seo_image = await getFullS3Url(
            formattedData?.seo_image
          ))
        : formattedData?.seo_image;


      // Generated the URL for the Episode Content Audio File
      if (formattedData?.episodeContent) {
        formattedData.episodeContent.audio.audiofile = formattedData
          ?.episodeContent?.audio?.audiofile
          ? await getFullS3Url(formattedData?.episodeContent?.audio?.audiofile)
          : null;
      }

      //Updated the tags based on the SelectedLanguage
      if (formattedData?.tags?.length) {
        formattedData.tags = formattedData.tags.map((tag) => ({
          ...tag._doc,
          title: tag.title?.[selectedLanguage] || "",
        }));
      }
      if (formattedData?.parentAlbum) {
        formattedData.parentAlbum =
          formattedData?.parentAlbum?.[type]?.title[selectedLanguage];
      }
      response = formattedData;
    }

    // More Podcast Like This
    const categoryIds = existingPodcastAlbum?.categories.map((cat) => cat._id);
    const tagIds = existingPodcastAlbum?.tags.map((tag) => tag._id);
    const morePodcastQuery = {
      active: true,
      [`${type}.active`]: true,
      _id: { $ne: existingPodcastAlbum?._id },
      $or: [{ categories: { $in: categoryIds } }, { tags: { $in: tagIds } }],
    };
    let existingPodcastLikeThis = await WisdomPodcastAlbumList.find(
      morePodcastQuery
    )
      .select(`title slug active ${type} thumbnail_image`)
      .limit(4);


    if (existingPodcastLikeThis) {
      morePodcastLikeList = await Promise.all(
        existingPodcastLikeThis.map(async (podcastAlbum) => {
          let formattedData = { ...podcastAlbum._doc };

          if (type === "web") {
            if (formattedData.web) {
              formattedData.web.title =
                formattedData.web.title?.[selectedLanguage] || "";
              formattedData.web.description =
                formattedData.web.description?.[selectedLanguage] || "";
              formattedData.web.shortDescription =
                formattedData.web.shortDescription?.[selectedLanguage] || "";
            }
          }
          if (type === "app") {

            if (formattedData.app) {
              formattedData.app.title =
                formattedData.app.title?.[selectedLanguage] || "";
              formattedData.app.description =
                formattedData.app.description?.[selectedLanguage] || "";
              formattedData.app.shortDescription =
                formattedData.app.shortDescription?.[selectedLanguage] || "";
            }
          }
          formattedData.thumbnail_image = formattedData?.thumbnail_image
            ? await getFullS3Url(formattedData?.thumbnail_image)
            : null;

          return formattedData;
        })
      );
    }

    // More Episode of this ExisitngPodcast Open Like This
    let moreEpisodeQuery = {
      active: true,
      [`${type}.active`]: true,
      parentAlbum: existingPodcastAlbum?._id,
      _id: { $ne: existingWisdomPodcastEpisode?._id },
    };

    let existingMoreEpisodeList = await WisdomPodcastEpisodeList.find(
      moreEpisodeQuery
    )
      .select(
        `title slug ${type} thumbnail_image episodeLogo_image thumbnail_image duration`
      )
      .sort({ sequence: 1 });

    if (existingMoreEpisodeList) {
      moreEpisodeList = await Promise.all(
        existingMoreEpisodeList.map(async (episodeData) => {
          const formattedData = {
            ...episodeData._doc,
            parentAlbum: parentSlug,
          };
          if (type === "web") {
            if (formattedData.web) {
              formattedData.web.title =
                formattedData.web.title?.[selectedLanguage] || "";
              formattedData.web.description =
                formattedData.web.description?.[selectedLanguage] || "";
              formattedData.web.shortDescription =
                formattedData.web.shortDescription?.[selectedLanguage] || "";
            }
          }
          if (type === "app") {
            if (formattedData.app) {
              formattedData.app.title =
                formattedData.app.title?.[selectedLanguage] || "";
              formattedData.app.description =
                formattedData.app.description?.[selectedLanguage] || "";
              formattedData.app.shortDescription =
                formattedData.app.shortDescription?.[selectedLanguage] || "";
            }
          }
          formattedData.duration =
            formattedData?.duration[selectedLanguage || "en"];
          formattedData.thumbnail_image = formattedData?.thumbnail_image
            ? await getFullS3Url(formattedData?.thumbnail_image)
            : null;
          formattedData.episodeLogo_image = formattedData?.episodeLogo_image
            ? await getFullS3Url(formattedData?.episodeLogo_image)
            : null;

          return formattedData;
        })
      );
    }

    res.status(200).json({
      success: true,
      message: "Wisdom Podcast Episode is Fetched Successfully",
      episodeData: response,
      morePodcastData: morePodcastLikeList,
      moreEpisodeData: moreEpisodeList,
    });
  }
);

module.exports = {
  createWisdomPodcastAlbumList,
  getWisdomPodcastAlbumList,
  getSingleWisdomPodcastAlbum,
  updateWisdomPodcastAlbum,
  getWisdomPodcastAlbumListForUser,
  getSinglePodcastAlbumBasedOnSlug,
  getSingleAlbumEpisodeBasedOnSlug,
};
