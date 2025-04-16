const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const PublicationCategory = require("../../../models/publication/books/publicationCategory");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createPublicationCategory = catchAsyncErrors(async (req, res, next) => {
  let {
    name,
    slug,
    metaTitle,
    sequence,
    tags,
    metaKeywords,
    metaDescription,
    customCode,
    web,
    app,
  } = req.body;

  let logoImgURL, bannerImgURL, thumbnailImgURL, seoImgURL, mobBannerImgURL;
  if (req.files) {
    const {
      logo_image,
      banner_image,
      thumbnail_image,
      seoImage,
      mob_banner_image,
    } = req.files;

    if (logo_image) logoImgURL = logo_image[0]?.key;
    if (banner_image) bannerImgURL = banner_image[0]?.key;
    if (thumbnail_image) thumbnailImgURL = thumbnail_image[0]?.key;
    if (seoImage) seoImgURL = seoImage[0]?.key;
    if (mob_banner_image) mobBannerImgURL = mob_banner_image[0]?.key;
  }

  if (tags !== undefined) {
    tags = tags ? tags.split(",").filter(Boolean) : [];
  }

  const existingPublicationCategory = await PublicationCategory.findOne({
    $or: [{ name }, { slug }],
  });
  if (existingPublicationCategory) {
    return next(
      new ErrorHandler(
        "Publication Category already exists with the provided Name or Slug",
        400
      )
    );
  }

  const publicationCategory = await PublicationCategory.create({
    name,
    slug,
    metaTitle,
    tags,
    metaDescription,
    metaKeywords,
    customCode,
    web: web && JSON.parse(web),
    app: app && JSON.parse(app),
    banner_image: bannerImgURL,
    logo_image: logoImgURL,
    thumbnail_image: thumbnailImgURL,
    seoImage: seoImgURL,
    mob_banner_image: mobBannerImgURL,
    sequence,
  });

  res.status(200).json({
    success: true,
    publicationCategory,
    message: "Publication Category created successfully",
  });
});

const getPublicationCategory = catchAsyncErrors(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  let query = {};
  if (req.query.field && req.query.text) {
    query[req.query.field] = { $regex: req.query.text, $options: "i" };
  }
  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  const publicationCategoryList = await PublicationCategory.find(query)
    .limit(limit)
    .skip(skip)
    .populate("tags");

  const totalCount = await PublicationCategory.countDocuments(query);

  for (let category of publicationCategoryList) {
    category.banner_image = category.banner_image
      ? await getFullS3Url(category.banner_image)
      : "";
    category.logo_image = category.logo_image
      ? await getFullS3Url(category.logo_image)
      : "";
    category.thumbnail_image = category.thumbnail_image
      ? await getFullS3Url(category.thumbnail_image)
      : "";
    category.seoImage = category.seoImage
      ? await getFullS3Url(category.seoImage)
      : "";
    category.mob_banner_image = category.mob_banner_image
      ? await getFullS3Url(category.mob_banner_image)
      : "";
  }

  res.status(200).json({
    success: true,
    message: "Publication Categories fetched successfully",
    publicationCategoryList,
    currentPage: page,
    limit,
    totalPage: Math.ceil(totalCount / limit),
    totalPublicationCategory: totalCount,
  });
});

const getSinglePublicationCategory = catchAsyncErrors(
  async (req, res, next) => {
    const categoryId = req.params.categoryId;

    const existingCategory = await PublicationCategory.findById(categoryId)
      .lean()
      .populate("tags");

    if (!existingCategory) {
      return next(
        new ErrorHandler("Publication Category not found", 404)
      );
    }

    existingCategory.logo_image = existingCategory.logo_image
      ? await getFullS3Url(existingCategory.logo_image)
      : "";
    existingCategory.banner_image = existingCategory.banner_image
      ? await getFullS3Url(existingCategory.banner_image)
      : "";
    existingCategory.thumbnail_image = existingCategory.thumbnail_image
      ? await getFullS3Url(existingCategory.thumbnail_image)
      : "";
    existingCategory.seoImage = existingCategory.seoImage
      ? await getFullS3Url(existingCategory.seoImage)
      : "";
    existingCategory.mob_banner_image = existingCategory.mob_banner_image
      ? await getFullS3Url(existingCategory.mob_banner_image)
      : "";

    res.status(200).json({
      success: true,
      message: "Publication Category fetched successfully",
      categoryData: existingCategory,
    });
  }
);

const updatePublicationCategory = catchAsyncErrors(async (req, res, next) => {
  const categoryId = req.params.categoryId;
  let {
    name,
    slug,
    metaTitle,
    metaDescription,
    sequence,
    tags,
    metaKeywords,
    customCode,
    web,
    app,
    active,
  } = req.body;

  const existingCategory = await PublicationCategory.findById(categoryId);
  if (!existingCategory) {
    return next(new ErrorHandler("Category not found", 400));
  }

  if (tags !== undefined) {
    tags = tags ? tags.split(",").filter(Boolean) : [];
  }

  if (name) existingCategory.name = name;
  if (slug) existingCategory.slug = slug;
  if (metaTitle) existingCategory.metaTitle = metaTitle;
  if (metaDescription) existingCategory.metaDescription = metaDescription;
  if (metaKeywords) existingCategory.metaKeywords = metaKeywords;
  if (customCode) existingCategory.customCode = customCode;
  if (sequence) existingCategory.sequence = sequence;
  if (web) existingCategory.web = JSON.parse(web);
  if (app) existingCategory.app = JSON.parse(app);
  if (active !== undefined) existingCategory.active = active;
  if (tags) existingCategory.tags = tags;

  if (req.files) {
    const {
      thumbnail_image,
      banner_image,
      logo_image,
      seoImage,
      mob_banner_image,
    } = req.files;

    if (thumbnail_image) {
      existingCategory.thumbnail_image = thumbnail_image[0]?.key;
    }
    if (banner_image) {
      existingCategory.banner_image = banner_image[0]?.key;
    }
    if (logo_image) {
      existingCategory.logo_image = logo_image[0]?.key;
    }
    if (seoImage) {
      existingCategory.seoImage = seoImage[0]?.key;
    }
    if (mob_banner_image) {
      existingCategory.mob_banner_image = mob_banner_image[0]?.key;
    }
  }

  await existingCategory.save();

  res.status(200).json({
    success: true,
    message: "Publication Category updated successfully",
    existingCategory,
  });
});

const getPublicationCategoryForUser = catchAsyncErrors(
  async (req, res, next) => {
    const type = req.query.type ?? "web";
    const selectedLanguage = req.query.selectedLanguage ?? "en";

    const query = { active: true, [`${type}.active`]: true };

    const publicationCategoryList = await PublicationCategory.find(query).sort({
      sequence: -1,
    });

    if (!publicationCategoryList.length) {
      return next(
        new ErrorHandler("No Publication Categories found", 400)
      );
    }

    const formattedPublicationCategoryList = await Promise.all(
      publicationCategoryList.map(async (category) => {
        const localizedData = category[type]
          ? {
              title: category[type]?.title?.[selectedLanguage] || "",
              description: category[type]?.description?.[selectedLanguage] || "",
              shortDescription:
                category[type]?.shortDescription?.[selectedLanguage] || "",
              active: category[type]?.active,
            }
          : {};

        return {
          ...category._doc,
          [type]: localizedData,
          banner_image: category.banner_image
            ? await getFullS3Url(category.banner_image)
            : "",
          logo_image: category.logo_image
            ? await getFullS3Url(category.logo_image)
            : "",
          thumbnail_image: category.thumbnail_image
            ? await getFullS3Url(category.thumbnail_image)
            : "",
          seoImage: category.seoImage
            ? await getFullS3Url(category.seoImage)
            : "",
          mob_banner_image: category.mob_banner_image
            ? await getFullS3Url(category.mob_banner_image)
            : "",
        };
      })
    );

    res.status(200).json({
      success: true,
      message: "Publication Categories fetched successfully",
      publicationCategoryData: formattedPublicationCategoryList,
    });
  }
);


module.exports = {
  createPublicationCategory,
  getPublicationCategory,
  getSinglePublicationCategory,
  updatePublicationCategory,
  getPublicationCategoryForUser,
}