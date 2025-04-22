const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const WisdomCategory = require("@models/wisdom/wisdomCategory");
const WisdomList = require("@models/wisdom/wisdomList");
const ErrorHandler = require("@utils/errorHandler");
const { getFullS3Url } = require("@utils/generateS3FullURL");
const { wisdomReserveKeywords } = require("@utils/reserveKeywords");

// Wisdom Category API's
const createWisdomCategory = catchAsyncErrors(async (req, res, next) => {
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

  // Check if the Slug is a Reserved Keyword
  if (wisdomReserveKeywords.includes(slug.toLowerCase())) {
    return next(
      new ErrorHandler("This slug is reserved and cannot be used.", 400)
    );
  }

  // Check if the Slug Already Exists in the WisdomList
  const existingSlugs = await WisdomList.findOne({ slug });
  if (existingSlugs) {
    return next(
      new ErrorHandler(
        "This slug already exists in WisdomList. Please choose another.",
        400
      )
    );
  }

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

  const existingWisdomCategory = await WisdomCategory.findOne({ name, slug });
  if (existingWisdomCategory) {
    return next(
      new ErrorHandler(
        "Wisdom Category already exists with the provided name or slug.",
        400
      )
    );
  }

  const wisdomCategory = await WisdomCategory.create({
    name,
    slug,
    tags,
    metaTitle,
    metaDescription,
    metaKeywords,
    customCode,
    web: web && JSON.parse(web),
    app: app && JSON.parse(app),
    banner_image: bannerImgURL,
    mob_banner_image: mobBannerImgURL,
    logo_image: logoImgURL,
    thumbnail_image: thumbnailImgURL,
    seoImage: seoImgURL,
    sequence,
  });

  res.status(200).json({
    success: true,
    wisdomCategory,
    message: "Wisdom Category created successfully",
  });
});

// Controller To Get Wisdom Category
const getWisdomCategory = catchAsyncErrors(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  let query = {};
  if (req.query.field && req.query.text) {
    const field = req.query.field;
    query[field] = { $regex: req.query.text, $options: "i" };
  }

  if (req.query.active) {
    query.active = req.query.active === "true";
  }

  let wisdomCategoryList;
  if (req.query.exportData === "true") {
    wisdomCategoryList = await WisdomCategory.find(query);
  } else {
    wisdomCategoryList = await WisdomCategory.find(query)
      .limit(limit)
      .populate({ path: "tags" })
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await WisdomCategory.countDocuments(query);

  if (!wisdomCategoryList) {
    return next(new ErrorHandler("No Wisdom Categories found.", 400));
  }

  for (let wisdomCategory of wisdomCategoryList) {
    if (wisdomCategory.banner_image) {
      wisdomCategory.banner_image = await getFullS3Url(
        wisdomCategory.banner_image
      );
    }
    if (wisdomCategory.logo_image) {
      wisdomCategory.logo_image = await getFullS3Url(wisdomCategory.logo_image);
    }
    if (wisdomCategory.thumbnail_image) {
      wisdomCategory.thumbnail_image = await getFullS3Url(
        wisdomCategory.thumbnail_image
      );
    }
    if (wisdomCategory.seoImage) {
      wisdomCategory.seoImage = await getFullS3Url(wisdomCategory.seoImage);
    }
    if (wisdomCategory.mob_banner_image) {
      wisdomCategory.mob_banner_image = await getFullS3Url(
        wisdomCategory.mob_banner_image
      );
    }
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Categories fetched successfully",
    wisdomCategoryList,
    currentPage: page,
    limit,
    skip,
    totalPage: Math.ceil(totalCount / limit),
    totalWisdomCategory: totalCount,
  });
});

// Controller To Get the Single Wisdom Category
const getSingleWisdomCategory = catchAsyncErrors(async (req, res, next) => {
  const categoryId = req.params.categoryId;

  const existingCategory = await WisdomCategory.findById(categoryId)
    .lean()
    .populate({ path: "tags" });

  if (!existingCategory) {
    return next(new ErrorHandler("Wisdom Category not found.", 404));
  }

  await Promise.all([
    existingCategory.logo_image &&
      getFullS3Url(existingCategory.logo_image).then(
        (url) => (existingCategory.logo_image = url)
      ),
    existingCategory.banner_image &&
      getFullS3Url(existingCategory.banner_image).then(
        (url) => (existingCategory.banner_image = url)
      ),
    existingCategory.thumbnail_image &&
      getFullS3Url(existingCategory.thumbnail_image).then(
        (url) => (existingCategory.thumbnail_image = url)
      ),
    existingCategory.seoImage &&
      getFullS3Url(existingCategory.seoImage).then(
        (url) => (existingCategory.seoImage = url)
      ),
    existingCategory.mob_banner_image &&
      getFullS3Url(existingCategory.mob_banner_image).then(
        (url) => (existingCategory.mob_banner_image = url)
      ),
  ]);

  res.status(200).json({
    success: true,
    message: "Wisdom Category fetched successfully",
    categoryData: existingCategory,
  });
});

// Controller To Update Wisdom Category
const updateWisdomCategory = catchAsyncErrors(async (req, res, next) => {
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

  const existingCategory = await WisdomCategory.findById(categoryId);
  if (!existingCategory) {
    return next(new ErrorHandler("Category not found.", 400));
  }

  // Check if the Slug is a Reserved Keyword
  if (wisdomReserveKeywords.includes(slug.toLowerCase())) {
    return next(
      new ErrorHandler("This slug is reserved and cannot be used.", 400)
    );
  }

  // Check if the Slug Already Exists in the WisdomList
  const existingSlugs = await WisdomList.findOne({ slug });
  if (existingSlugs) {
    return next(
      new ErrorHandler(
        "This slug already exists in WisdomList. Please choose another.",
        400
      )
    );
  }

  if (tags !== undefined) {
    tags = tags ? tags.split(",").filter(Boolean) : [];
  }

  if (name) existingCategory.name = name;
  if (active !== null && active !== undefined) existingCategory.active = active;
  if (slug) existingCategory.slug = slug;
  if (tags) existingCategory.tags = tags;
  if (metaTitle) existingCategory.metaTitle = metaTitle;
  if (metaDescription) existingCategory.metaDescription = metaDescription;
  if (metaKeywords) existingCategory.metaKeywords = metaKeywords;
  if (customCode) existingCategory.customCode = customCode;
  if (sequence) existingCategory.sequence = sequence;
  if (web) existingCategory.web = JSON.parse(web);
  if (app) existingCategory.app = JSON.parse(app);

  if (req.files) {
    const {
      thumbnail_image,
      banner_image,
      logo_image,
      seoImage,
      mob_banner_image,
    } = req.files;
    if (thumbnail_image)
      existingCategory.thumbnail_image = thumbnail_image[0]?.key;
    if (banner_image) existingCategory.banner_image = banner_image[0]?.key;
    if (logo_image) existingCategory.logo_image = logo_image[0]?.key;
    if (seoImage) existingCategory.seoImage = seoImage[0]?.key;
    if (mob_banner_image)
      existingCategory.mob_banner_image = mob_banner_image[0]?.key;
  }

  await existingCategory.save();

  res.status(200).json({
    success: true,
    message: "Wisdom Category updated successfully",
    existingCategory,
  });
});

// Controller To Get Wisdom Category for the User End
const getWisdomCategoryForUser = catchAsyncErrors(async (req, res, next) => {
  const type = req.query.type || "web";
  const selectedLanguage = req.query.selectedLanguage || "en";

  let query = { active: true, [`${type}.active`]: true };

  let wisdomCategoryList = await WisdomCategory.find(query);
  const totalCount = await WisdomCategory.countDocuments(query);

  console.log("ljkasdvnkjlsndfvjn", wisdomCategoryList);

  if (!wisdomCategoryList || wisdomCategoryList.length === 0) {
    return next(new ErrorHandler("No Wisdom Categories found.", 400));
  }

  const formattedWisdomCategoryList = await Promise.all(
    wisdomCategoryList.map(async (wisdomCategory) => {
      console.log("adcjknskdj", wisdomCategory);
      const localizedData = wisdomCategory[type]
        ? {
            title: wisdomCategory[type].title?.[selectedLanguage] || "",
            description:
              wisdomCategory[type].description?.[selectedLanguage] || "",
            shortDescription:
              wisdomCategory[type].shortDescription?.[selectedLanguage] || "",
            bottomDescription:
              wisdomCategory[type].bottomDescription?.[selectedLanguage] || "",
            active: wisdomCategory[type]?.active || false,
          }
        : {};

      console.log("localizedDatalocalizedData", localizedData);

      const { app, web, ...rest } = wisdomCategory._doc;
      return {
        ...rest,
        [type]: localizedData,
        banner_image: wisdomCategory.banner_image
          ? await getFullS3Url(wisdomCategory.banner_image)
          : "",
        logo_image: wisdomCategory.logo_image
          ? await getFullS3Url(wisdomCategory.logo_image)
          : "",
        thumbnail_image: wisdomCategory.thumbnail_image
          ? await getFullS3Url(wisdomCategory.thumbnail_image)
          : "",
        seoImage: wisdomCategory.seoImage
          ? await getFullS3Url(wisdomCategory.seoImage)
          : "",
        mob_banner_image: wisdomCategory.mob_banner_image
          ? await getFullS3Url(wisdomCategory.mob_banner_image)
          : "",
      };
    })
  );

  console.log(
    "formattedWisdomCategoryListformattedWisdomCategoryList",
    formattedWisdomCategoryList
  );

  res.status(200).json({
    success: true,
    message: "Wisdom Categories fetched successfully",
    wisdomCategoryList: formattedWisdomCategoryList,
    totalWisdomCategory: totalCount,
  });
});

module.exports = {
  createWisdomCategory,
  getWisdomCategory,
  getSingleWisdomCategory,
  updateWisdomCategory,
  getWisdomCategoryForUser,
};
