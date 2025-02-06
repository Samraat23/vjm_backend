const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const WisdomCategory = require("../../models/wisdom/wisdomCategory");
const WisdomList = require("../../models/wisdom/wisdomList");
const ErrorHandler = require("../../utils/errorHandler");
const { wisdomReserveKeywords } = require("../../utils/reserveKeywords");

// Wisdom Category API's
exports.createWisdomCategory = catchAsyncErrors(async (req, res, next) => {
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
  if (wisdomReserveKeywords.includes(slug.toLowerCase())) {
    return next(new ErrorHandler("This slug is reserved and cannot be used.", 400));
  }

  // Check if the Slug is Already Exists in the WisdomList
  const existingSlugs = await WisdomList.findOne({ slug });
  if (existingSlugs) {
    return next(new ErrorHandler("This slug already exists in WisdomList. Please choose another.", 400));
  }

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
    tags: tags,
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
      .limit(limit).populate({
        path: "tags",
      })
      .skip(skip).sort({ createdAt: -1 });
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

  const existingCategory = await WisdomCategory.findById(categoryId).lean().populate({
    path: "tags"
  });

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
  const existingCategory = await WisdomCategory.findById(categoryId);
  if (!existingCategory) {
    return next(new ErrorHandler("Category Not Found", 400));
  }

  // Check if the Slug is a Reserved Keyword
  if (wisdomReserveKeywords.includes(slug.toLowerCase())) {
    return next(new ErrorHandler("This slug is reserved and cannot be used.", 400));
  }

  // Check if the Slug is Already Exists in the WisdomList
  const existingSlugs = await WisdomList.findOne({ slug });
  if (existingSlugs) {
    return next(new ErrorHandler("This slug already exists in WisdomList. Please choose another.", 400));
  }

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
    message: "Wisdom Category is Updated Successfully",
    existingCategory,
  });
});

// Controller To get Wisdom Category for the User End
exports.getWisdomCategoryForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  console.log("The wisdomCategory for User value is:", req.query);

  const type = req.query.type || "web"; // Default to 'web'
  const selectedLanguage = req.query.selectedLanguage || "en";

  let query = { active: true, [`${type}.active`]: true };

  console.log("The Query value is:", query);

  let wisdomCategoryList = await WisdomCategory.find(query);
  const totalCount = await WisdomCategory.countDocuments(query);

  if (!wisdomCategoryList || wisdomCategoryList.length === 0) {
    return next(new ErrorHandler("No Wisdom Categories Found to Fetch", 400));
  }

  const formattedWisdomCategoryList = wisdomCategoryList.map((wisdomCategory) => {
    console.log('Wisdom category value is:', wisdomCategory[type]);
    // Dynamically get data based on 'type'
    const localizedData = wisdomCategory[type]
      ? {
        title: wisdomCategory[type].title?.[selectedLanguage] || "",
        description: wisdomCategory[type].description?.[selectedLanguage] || "",
        shortDescription: wisdomCategory[type].shortDescription?.[selectedLanguage] || "",
        active: wisdomCategory[type]?.active || false,
      }
      : {};


    const { app, web, ...rest } = wisdomCategory._doc;
    return {
      ...rest,
      [type]: localizedData,
      banner_image: wisdomCategory.banner_image
        ? `${url}public${wisdomCategory.banner_image}`
        : "",
      logo_image: wisdomCategory.logo_image
        ? `${url}public${wisdomCategory.logo_image}`
        : "",
      thumbnail_image: wisdomCategory.thumbnail_image
        ? `${url}public${wisdomCategory.thumbnail_image}`
        : "",
    };
  });

  console.log("The formatted Data value is:", formattedWisdomCategoryList)

  res.status(200).json({
    success: true,
    message: "All Wisdom Category List Fetched Successfully",
    wisdomCategoryList: formattedWisdomCategoryList,
    totalWisdomCategory: totalCount,
  });
});

