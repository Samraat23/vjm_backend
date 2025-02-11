const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors")
const PublicationCategory = require("../../../models/publication/books/publicationCategoryModel");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createPublicationCategory = catchAsyncErrors(async (req, res, next) => {
  let {
    name,
    slug,
    metaTitle,
    sequence,
    tags,
    metaKeywords,
    metaDescription,
    web,
    app,
  } = req.body;

  // Check if the Slug is a Reserved Keyword
  // if (wisdomReserveKeywords.includes(slug.toLowerCase())) {
  //   return next(new ErrorHandler("This slug is reserved and cannot be used.", 400));
  // }

  // Check if the Slug is Already Exists in the WisdomList
  // const existingSlugs = await WisdomList.findOne({ slug });
  // if (existingSlugs) {
  //   return next(new ErrorHandler("This slug already exists in WisdomList. Please choose another.", 400));
  // }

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

  if (tags !== undefined) {

    if (tags) {

      tags = tags?.split(",").filter(Boolean);
    } else {

      tags = [];
    }
  }

  const existingPublicationCategory = await PublicationCategory.findOne({
    name: name,
    slug: slug,
  });
  if (existingPublicationCategory) {
    return next(
      new ErrorHandler(
        "Publication Category is Already Exists with Provided Name or Slug"
      )
    );
  }

  const publicationCategory = await PublicationCategory.create({
    name: name,
    slug: slug,
    metaTitle: metaTitle,
    tags: tags,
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
    publicationCategory,
    message: "Publication Category is Created Successfully",
  });
});

exports.getPublicationCategory = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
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

  let publicationCategoryList;
  if (req.query.exportData === "true") {
    publicationCategoryList = await PublicationCategory.find(query);
  } else {
    publicationCategoryList = await PublicationCategory.find(query)
      .limit(limit).populate({
        path: "tags",
      })
      .skip(skip);
  }
  const totalCount = await PublicationCategory.find(query).countDocuments();

  if (!publicationCategoryList) {
    return next(
      new ErrorHandler("No Publication Category are Found to Fetched", 400)
    );
  }

  for (let publicationCategory of publicationCategoryList) {
    if (publicationCategory.banner_image) {
      publicationCategory.banner_image = `${url}public${publicationCategory.banner_image}`;
    }
    if (publicationCategory.logo_image) {
      publicationCategory.logo_image = `${url}public${publicationCategory.logo_image}`;
    }
    if (publicationCategory.thumbnail_image) {
      publicationCategory.thumbnail_image = `${url}public${publicationCategory.thumbnail_image}`;
    }
  }

  res.status(200).json({
    success: true,
    message: "All publication Category List is Fetched Successfully",
    publicationCategoryList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalPublicationCategory: totalCount,
  });
});

exports.getSinglePublicationCategory = catchAsyncErrors(async (req, res, next) => {
  const url = req.protocol + "://" + req.get("host");
  const categoryId = req.params.categoryId;

  const existingCategory = await PublicationCategory.findById(categoryId).lean().populate({
    path: "tags"
  });

  if (!existingCategory) {
    return new ErrorHandler("Publication Category Doesn't Existing or Found", 404);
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
    message: "Publication Category is Fetched Successfully",
    categoryData: existingCategory,
  });
});

exports.updatePublicationCategory = catchAsyncErrors(async (req, res, next) => {
  const categoryId = req.params.categoryId;
  let {
    name,
    slug,
    metaTitle,
    metaDescription,
    sequence,
    tags,
    metaKeywords,
    web,
    app,
    active,
  } = req.body;


  // Fetch the existing Category
  const existingCategory = await PublicationCategory.findById(categoryId);
  if (!existingCategory) {
    return next(new ErrorHandler("Category Not Found", 400));
  }

  // Check if the Slug is a Reserved Keyword
  // if (publicationReserveKeywords.includes(slug.toLowerCase())) {
  //     return next(new ErrorHandler("This slug is reserved and cannot be used.", 400));
  // }

  // Check if the Slug is Already Exists in the publicationList
  // const existingSlugs = await WisdomList.findOne({ slug });
  // if (existingSlugs) {
  //   return next(new ErrorHandler("This slug already exists in WisdomList. Please choose another.", 400));
  // }

  if (tags !== undefined) {
    if (tags) {
      tags = tags?.split(",").filter(Boolean);
    } else {
      tags = [];
    }
  }

  // Update Category details
  if (name) existingCategory.name = name;
  if (active !== null && active !== undefined) existingCategory.active = active;
  if (slug) existingCategory.slug = slug;
  if (tags) existingCategory.tags = tags;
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
    message: "Publication Category is Updated Successfully",
    existingCategory,
  });
});


// Get All Publication Category For User
exports.getPublicationCategoryForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const type = req.query.type ?? 'web';
  const selectedLanguage = req.query.selectedLanguage ?? 'en';

  let query = { active: true, [`${type}.active`]: true };


  const publicationCategoryList = await PublicationCategory.find(query).sort({ sequence: -1 });
  console.log("The publicationCategoryList value is:", publicationCategoryList);

  if (!publicationCategoryList || publicationCategoryList.length === 0) {
    return next(new ErrorHandler("No Wisdom Publication CategoryList is Found to Fetch", 400));
  }

  const formattedPublicationCategoryList = publicationCategoryList?.map((publicationCategory) => {
    const localizedData = publicationCategory[type] ? {
      title: publicationCategory[type]?.title?.[selectedLanguage] || '',
      description: publicationCategory[type]?.description?.[selectedLanguage] || '',
      shortDescription: publicationCategory[type]?.shortDescription?.[selectedLanguage] || '',
      active: publicationCategory[type]?.active
    } : {};

    const { app, web, ...rest } = publicationCategory._doc;

    return {
      ...rest,
      [type]: localizedData,
      banner_image: publicationCategory.banner_image
        ? `${url}public${publicationCategory.banner_image}`
        : "",
      logo_image: publicationCategory.logo_image
        ? `${url}public${publicationCategory.logo_image}`
        : "",
      thumbnail_image: publicationCategory.thumbnail_image
        ? `${url}public${publicationCategory.thumbnail_image}`
        : "",
    }
  })


  res.status(200).json({
    success: true,
    message: "Publication Category is Fetched Successfully",
    publicationCategoryData: formattedPublicationCategoryList
  })
})