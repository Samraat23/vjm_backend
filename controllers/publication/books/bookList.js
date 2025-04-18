const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const BookList = require("../../../models/publication/books/bookList");
const { cleanS3Path } = require("../../../utils/configUtils/cleanPathURL");
const {
  getMatchingTagIds,
} = require("../../../utils/configUtils/matchingTags");
const ErrorHandler = require("../../../utils/errorHandler");
const { getFullS3Url } = require("../../../utils/generateS3FullURL");

const createBookList = catchAsyncErrors(async (req, res, next) => {
  let {
    title,
    shortDescription,
    slug,
    mrp,
    selling_price,
    edition,
    no_of_pages,
    rating,
    publish_date,
    tags,
    categories,
    our_status,
    isbn_code,
    authors,
    sku_code,
    publishers,
    language,
    book_type,
    metaTitle,
    metaDescription,
    metaKeywords,
    web,
    app,
    spiritual_book,
    sequence,
    other_images,
    active,
    customCode
  } = req.body;

  let deskImgURL;
  let mobImgURL;
  let seoImgURL;
  let featuredImgURL;
  let thumbnailImgURL;
  if (req.files) {
    const {
      desk_banner_image,
      mob_banner_image,
      featured_image,
      thumbnail_image,
      seoImage,
      other_images,
    } = req.files;
    if (desk_banner_image) {
      deskImgURL = desk_banner_image[0]?.key;
    }
    if (mob_banner_image) {
      mobImgURL = mob_banner_image[0]?.key;
    }
    if (thumbnail_image) {
      thumbnailImgURL = thumbnail_image[0]?.key;
    }
    if (featured_image) {
      featuredImgURL = featured_image[0]?.key;
    }
    if (seoImage) {
      seoImgURL = seoImage[0]?.key;
    }
  }

  const createdBookList = await BookList.create({
    title,
    shortDescription,
    slug,
    mrp,
    selling_price,
    sku_code,
    edition,
    our_status,
    no_of_pages,
    rating,
    publish_date,
    tags: tags ? tags.split(",").filter(Boolean) : [],
    categories: categories ? categories.split(",").filter(Boolean) : [],
    authors: authors ? authors.split(",").filter(Boolean) : [],
    publishers: publishers ? publishers.split(",").filter(Boolean) : [],
    language,
    book_type: book_type ? JSON.parse(book_type) : undefined,
    isbn_code,
    metaTitle,
    metaDescription,
    metaKeywords,
    customCode,
    seoImage: seoImgURL,
    web: web ? JSON.parse(web) : undefined,
    app: app ? JSON.parse(app) : undefined,
    spiritual_book: spiritual_book ? JSON.parse(spiritual_book) : undefined,
    sequence,
    desk_banner_image: deskImgURL,
    mob_banner_image: mobImgURL,
    featured_image: featuredImgURL,
    thumbnail_image: thumbnailImgURL,
    other_images: other_images ? JSON.parse(other_images) : undefined,
    active,
  });

  res.status(200).json({
    success: true,
    message: "Book List is Created Successfully",
    bookList: createdBookList,
  });
});

// Controller To Get Wisdom Publication Book List
const getAllBookList = catchAsyncErrors(async (req, res, next) => {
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

  let publicationBookList;
  if (req.query.exportData === "true") {
    publicationBookList = await BookList.find(query);
  } else {
    publicationBookList = await BookList.find(query)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
  }
  const totalCount = await BookList.find(query).countDocuments();

  if (!publicationBookList) {
    return next(new ErrorHandler("No Book List are Found to Fetched", 400));
  }

  for (let publicationBook of publicationBookList) {
    if (publicationBook.desk_banner_image) {
      publicationBook.desk_banner_image = await getFullS3Url(
        publicationBook.desk_banner_image
      );
    }
    if (publicationBook.mob_banner_image) {
      publicationBook.mob_banner_image = await getFullS3Url(
        publicationBook.mob_banner_image
      );
    }
    if (publicationBook.thumbnail_image) {
      publicationBook.thumbnail_image = await getFullS3Url(
        publicationBook.thumbnail_image
      );
    }
    if (publicationBook.featured_image) {
      publicationBook.featured_image = await getFullS3Url(
        publicationBook.featured_image
      );
    }

    if (publicationBook.seoImage) {
      publicationBook.seoImage = await getFullS3Url(
        publicationBook.seoImage
      );
    }
  }

  res.status(200).json({
    success: true,
    message: "All Wisdom Book List is Fetched Successfully",
    publicationBookList,
    currentPage: page,
    limit: limit,
    skip: skip,
    totalPage: Math.ceil(totalCount / limit),
    totalWisdomPublicationBooks: totalCount,
  });
});

// Controller To Get the Single Book List
const getSingleBookList = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const bookId = req.params.bookId;

  const existingBookList = await BookList.findById(bookId)
    .populate({ path: "publishers" })
    .populate({ path: "authors" })
    .populate({
      path: "categories",
    })
    .populate({
      path: "tags",
    })
    .lean();

  if (!existingBookList) {
    return new ErrorHandler(
      "Wisdom Publication Book Doesn't Existing or Found",
      404
    );
  }

  if (existingBookList) {
    existingBookList.desk_banner_image
      ? (existingBookList.desk_banner_image = await getFullS3Url(
          existingBookList?.desk_banner_image
        ))
      : existingBookList?.desk_banner_image;
    existingBookList.mob_banner_image
      ? (existingBookList.mob_banner_image = await getFullS3Url(
          existingBookList?.mob_banner_image
        ))
      : existingBookList?.mob_banner_image;
    existingBookList.thumbnail_image
      ? (existingBookList.thumbnail_image = await getFullS3Url(
          existingBookList?.thumbnail_image
        ))
      : existingBookList?.thumbnail_image;
    existingBookList.featured_image
      ? (existingBookList.featured_image = await getFullS3Url(
          existingBookList?.featured_image
        ))
      : existingBookList?.featured_image;

      existingBookList.seoImage
      ? (existingBookList.seoImage = await getFullS3Url(
          existingBookList?.seoImage
        ))
      : existingBookList?.seoImage;
  }

  if (existingBookList?.other_images) {
    existingBookList.other_images = await Promise.all(
      existingBookList.other_images.map(
        async (other_image) => await getFullS3Url(other_image)
      )
    );
  }

  console.log("book", existingBookList)

  res.status(200).json({
    success: true,
    message: "Wisdom Publication BookList is Fetched Successfully",
    wisdomBookData: existingBookList,
  });
});

//Controller To Update Book List
const updateBookList = catchAsyncErrors(async (req, res, next) => {
  const bookId = req.params.bookId;
  let {
    title,
    shortDescription,
    slug,
    mrp,
    selling_price,
    edition,
    isbn_code,
    no_of_pages,
    sku_code,
    rating,
    publish_date,
    our_status,
    tags,
    categories,
    authors,
    publishers,
    language,
    book_type,
    metaTitle,
    metaDescription,
    metaKeywords,
    customCode,
    web,
    app,
    spiritual_book,
    sequence,
    other_images,
    active,
  } = req.body;

  const parseOtherImages = Array.isArray(other_images)
    ? other_images
    : JSON.parse(other_images || "[]");

  const updatedCleanImagePaths = parseOtherImages.map((other_image) =>
    cleanS3Path(other_image)
  );

  // Fetch the existing Category
  const existingBookList = await BookList.findById(bookId);
  if (!existingBookList) {
    return next(new ErrorHandler("Wisdom Publication Book is Not Found", 400));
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
  if (authors !== undefined) {
    if (authors) {
      authors = authors?.split(",").filter(Boolean);
    } else {
      authors = [];
    }
  }

  if (publishers !== undefined) {
    if (publishers) {
      publishers = publishers?.split(",").filter(Boolean);
    } else {
      publishers = [];
    }
  }

  // Update Category details
  if (title) existingBookList.title = title;
  if (shortDescription) existingBookList.shortDescription = shortDescription;
  if (active !== null && active !== undefined) existingBookList.active = active;
  if (slug) existingBookList.slug = slug;
  if (mrp) existingBookList.mrp = mrp;
  if (sku_code) existingBookList.sku_code = sku_code;
  if (selling_price) existingBookList.selling_price = selling_price;
  if (edition) existingBookList.edition = edition;
  if (our_status) existingBookList.our_status = our_status;
  if (no_of_pages) existingBookList.no_of_pages = no_of_pages;
  if (rating) existingBookList.rating = rating;
  if (authors) existingBookList.authors = authors;
  if (isbn_code) existingBookList.isbn_code = isbn_code;
  if (publish_date) existingBookList.publish_date = publish_date;
  if (publishers) existingBookList.publishers = publishers;
  if (spiritual_book)
    existingBookList.spiritual_book = JSON.parse(spiritual_book);
  if (language) existingBookList.language = language;
  if (book_type) existingBookList.book_type = JSON.parse(book_type);
  if (metaTitle) existingBookList.metaTitle = metaTitle;
  if (metaDescription) existingBookList.metaDescription = metaDescription;
  if (metaKeywords) existingBookList.metaKeywords = metaKeywords;
  if (customCode) existingBookList.customCode = customCode;
  if (tags) existingBookList.tags = tags;
  if (categories) existingBookList.categories = categories;
  if (sequence) existingBookList.sequence = sequence;
  if (web) existingBookList.web = JSON.parse(web);
  if (app) existingBookList.app = JSON.parse(app);
  if (other_images) existingBookList.other_images = updatedCleanImagePaths;

  if (req.files) {
    const {
      thumbnail_image,
      desk_banner_image,
      mob_banner_image,
      featured_image,
      seoImage
    } = req.files;

    if (thumbnail_image) {
      existingBookList.thumbnail_image = thumbnail_image[0]?.key;
    }
    if (desk_banner_image) {
      existingBookList.desk_banner_image = desk_banner_image[0]?.key;
    }
    if (mob_banner_image) {
      existingBookList.mob_banner_image = mob_banner_image[0]?.key;
    }
    if (featured_image) {
      existingBookList.featured_image = featured_image[0]?.key;
    }

    if (seoImage) {
      existingBookList.seoImage = seoImage[0]?.key;
    }
  }

  await existingBookList.save();

  res.status(200).json({
    success: true,
    message: "Wisdom Publication Album is Updated Successfully",
    existingBookList,
  });
});

// Controller To Get Wisdom Publication Book List for User
const getPublicationBookListForUser = catchAsyncErrors(
  async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const bookType = req.query.bookType ?? "ebook";
    const type = req.query.type ?? "web";

    const skip = (page - 1) * limit;

    let query = {
      active: true,
      [`${type}.active`]: true,
      [`book_type.${bookType}`]: true,
    };

    if (req.query.categories) {
      query.categories = {
        $in: req.query.categories.split(",").map((cat) => cat.trim()),
      };
    }

    if (req.query.tags) {
      query.tags = { $in: req.query.tags.split(",").map((tag) => tag.trim()) };
    }

    // Handle search text for title and tags
    if (req.query.text) {
      const textSearch = req.query.text.trim();
      const titleField = `${type}.title.${selectedLanguage}`;
      const matchingTagIds = await getMatchingTagIds(
        textSearch,
        selectedLanguage
      );

      query.$or = [
        { [titleField]: { $regex: new RegExp(textSearch, "i") } },
        { tags: { $in: matchingTagIds } },
      ];
    }
    let sortvalue = { sequence: 1 };
    if (req.query.sort === "atoz") {
      sortvalue = { [`${type}.title.${selectedLanguage}`]: 1 };
    } else if (req.query.sort === "ztoa") {
      sortvalue = { [`${type}.title.${selectedLanguage}`]: -1 };
    } else if (req.query.sort === "newest") {
      sortvalue = { createdAt: -1 };
    } else if (req.query.sort === "oldest") {
      sortvalue = { createdAt: 1 };
    }

    // WisdomBook List Fetch Start
    let wisdomBookList = await BookList.find(query)
      .populate({
        path: "categories",
      })
      .populate({
        path: "publishers",
      })
      .populate({
        path: "authors",
      })
      .populate({
        path: "tags",
      })
      .sort(sortvalue);
    const totalCount = await BookList.find(query).countDocuments();

    if (!wisdomBookList) {
      return next(
        new ErrorHandler("No Wisdom Book List are Found to Fetched", 400)
      );
    }

    // Validate the Each Category and Tags Status is True For Book List
    const filteredBookList = wisdomBookList.filter((book) => {
      const areAllCategoriesActive = book.categories.every((cat) => cat.active);
      const areAllTagsActive = book.tags.every((tag) => tag.active);
      return areAllCategoriesActive && areAllTagsActive;
    });

    const formattedBookList = filteredBookList.map((bookData) => {
      const formattedData = { ...bookData._doc };

      if (formattedData?.authors?.length) {
        formattedData.authors = formattedData?.authors?.map((author) => ({
          ...author._doc,
          title: author?.title?.[selectedLanguage] || "",
        }));
      }
      if (type === "web") {
        delete formattedData.app;
        if (bookData.web) {
          if (bookData.web) {
            formattedData.web.title =
              bookData.web.title?.[selectedLanguage] || "";
            formattedData.web.description =
              bookData.web.description?.[selectedLanguage] || "";
            formattedData.web.shortDescription =
              bookData.web.shortDescription?.[selectedLanguage] || "";
          }
        }
      }
      if (type === "app") {
        delete formattedData.web;
        if (bookData.app) {
          if (bookData.app) {
            formattedData.app.title =
              bookData.app.title?.[selectedLanguage] || "";
            formattedData.app.description =
              bookData.app.description?.[selectedLanguage] || "";
            formattedData.app.shortDescription =
              bookData.app.shortDescription?.[selectedLanguage] || "";
          }
        }
      }
      return formattedData;
    });

    for (let wisdomBookData of formattedBookList) {
      if (wisdomBookData.desk_banner_image) {
        wisdomBookData.desk_banner_image = await getFullS3Url(
          wisdomBookData.desk_banner_image
        );
      }
      if (wisdomBookData.mob_banner_image) {
        wisdomBookData.mob_banner_image = await getFullS3Url(
          wisdomBookData.mob_banner_image
        );
      }
      if (wisdomBookData.thumbnail_image) {
        wisdomBookData.thumbnail_image = await getFullS3Url(
          wisdomBookData.thumbnail_image
        );
      }
      if (wisdomBookData.featured_image) {
        wisdomBookData.featured_image = await getFullS3Url(
          wisdomBookData.featured_image
        );
      }

      if (wisdomBookData.seoImage) {
        wisdomBookData.seoImage = await getFullS3Url(
          wisdomBookData.seoImage
        );
      }
    }

    //  Wisdom Book List End

    const recentBookList = await BookList.find({
      active: true,
      [`${type}.active`]: true,
    })
      .select("web app title slug mrp selling_price thumbnail_image")
      .sort({ createdAt: -1 })
      .limit(3);

    const formattedRecentBookList = await Promise.all(
      recentBookList.map(async (recentBook) => {
        const formattedData = { ...recentBook._doc };

        formattedData.thumbnail_image = await getFullS3Url(
          formattedData?.thumbnail_image
        );
        if (type === "web") {
          delete formattedData.app;
          if (recentBook.web) {
            formattedData.web.title =
              recentBook.web.title?.[selectedLanguage] || "";
            formattedData.web.description =
              recentBook.web.description?.[selectedLanguage] || "";
            formattedData.web.shortDescription =
              recentBook.web.shortDescription?.[selectedLanguage] || "";
          }
        }
        if (type === "app") {
          delete formattedData.web;
          if (recentBook.app) {
            formattedData.app.title =
              recentBook.app.title?.[selectedLanguage] || "";
            formattedData.app.description =
              recentBook.app.description?.[selectedLanguage] || "";
            formattedData.app.shortDescription =
              recentBook.app.shortDescription?.[selectedLanguage] || "";
          }
        }
        return formattedData;
      })
    );

    // Apply pagination
    const paginatedList = formattedBookList.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      message: "All Wisdom Publication Book List is Fetched Successfully",
      wisdomPublicationBookList: paginatedList,
      recentBooks: formattedRecentBookList,
      currentPage: page,
      limit: limit,
      skip: skip,
      totalPage: Math.ceil(totalCount / limit),
      totalWisdomPublicationBooks: totalCount,
    });
  }
);

// Controller To Get the Single Wisdom Book List Based on Slug
const getSingleBookForUserBasedOnSlug = catchAsyncErrors(
  async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const type = req.query.type ?? "web";
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const bookType = req.query.bookType ?? "";

    const bookSlug = req.params.bookSlug;

    let formattedRelatedList = [];
    let reviewList = [];

    const existingBookList = await BookList.findOne({
      slug: bookSlug,
      active: true,
    })
      .populate({
        path: "tags",
      })
      .populate({
        path: "publishers",
      })
      .populate({
        path: "authors",
      })
      .populate({
        path: "categories",
      });

    let response = null;

    if (!existingBookList) {
      return new ErrorHandler(
        "Wisdom Publication Book List Doesn't Existing or Found",
        404
      );
    }

    if (existingBookList) {
      const tagIds = existingBookList?.tags?.map((tag) => tag._id);
      const formattedData = { ...existingBookList._doc };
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
      formattedData.desk_banner_image
        ? (formattedData.desk_banner_image = await getFullS3Url(
            formattedData?.desk_banner_image
          ))
        : formattedData?.desk_banner_image;
      formattedData.mob_banner_image
        ? (formattedData.mob_banner_image = await getFullS3Url(
            formattedData?.mob_banner_image
          ))
        : formattedData?.mob_banner_image;
      formattedData.thumbnail_image
        ? (formattedData.thumbnail_image = await getFullS3Url(
            formattedData?.thumbnail_image
          ))
        : formattedData?.thumbnail_image;
      formattedData.featured_image
        ? (formattedData.featured_image = await getFullS3Url(
            formattedData?.featured_image
          ))
        : formattedData?.featured_image;

        formattedData.seoImage
        ? (formattedData.seoImage = await getFullS3Url(
            formattedData?.seoImage
          ))
        : formattedData?.seoImage;
      if (formattedData?.other_images) {
        let otherImagesArray = Array.isArray(formattedData.other_images)
          ? formattedData.other_images
          : [formattedData.other_images];

        otherImagesArray = await Promise.all(
          otherImagesArray.map(async (image) => await getFullS3Url(image))
        );

        formattedData.other_images = [
          formattedData.featured_image,
          ...otherImagesArray.filter(
            (img) => img !== formattedData.featured_image
          ),
        ];
      }
      if (formattedData?.tags?.length) {
        formattedData.tags = formattedData.tags.map((tag) => ({
          ...tag._doc,
          title: tag.title?.[selectedLanguage] || "",
        }));
      }
      if (formattedData?.categories?.length) {
        formattedData.categories = formattedData.categories.map((cat) => {
          const newCategory = { ...cat._doc }; // Copy category object

          // Explicitly delete the opposite type field
          if (type === "web") {
            delete newCategory.app;
          } else if (type === "app") {
            delete newCategory.web;
          }

          // Add selected language data
          newCategory[type] = {
            title: cat?.[type]?.title?.[selectedLanguage] || "",
            description: cat?.[type]?.description?.[selectedLanguage] || "",
            shortDescription:
              cat?.[type]?.shortDescription?.[selectedLanguage] || "",
          };

          return newCategory;
        });
      }
      // Formated the Publisher based on the Lanuguage
      if (formattedData?.publishers?.length) {
        formattedData.publishers = formattedData?.publishers.map(
          (publisher) => ({
            ...publisher._doc,
            title: publisher?.title?.[selectedLanguage] || "",
          })
        );
      }
      // Formatted the Authors Based on the selectedLanguage
      if (formattedData?.authors?.length) {
        formattedData.authors = await Promise.all(
          formattedData.authors.map(async (author) => {
            const bookCount = await BookList.countDocuments({
              authors: author._id,
            }); // Count books by author
            return {
              ...author._doc,
              title: author?.title?.[selectedLanguage] || "",
              author_image: (await getFullS3Url(author?.author_image)) || null,
              book_published: bookCount,
            };
          })
        );
      }

      // Prepare query for related Book lists (EXCLUDE existingBookList)
      let relatedQuery = {
        active: true,
        [`${type}.active`]: true,
        // book_type: existingBookList?.book_type,
        [`book_type.${bookType}`]: true,
        _id: { $ne: existingBookList._id },
      };

      if (tagIds?.length) {
        relatedQuery.tags = { $in: tagIds };
      }

      // Related BooK List Fetching Based on the Type and Tags
      let relatedList = await BookList.find(relatedQuery)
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
            formattedRelatedData.thumbnail_image = await getFullS3Url(
              formattedRelatedData.thumbnail_image
            );
            formattedRelatedData.desk_banner_image = await getFullS3Url(
              formattedRelatedData.desk_banner_image
            );
            formattedRelatedData.featured_image = await getFullS3Url(
              formattedRelatedData.featured_image
            );
            if (type === "web") {
              delete formattedRelatedData.app;
              if (formattedRelatedData.web) {
                if (formattedRelatedData.web) {
                  formattedRelatedData.web.title =
                    formattedRelatedData.web.title?.[selectedLanguage] || "";
                  formattedRelatedData.web.description =
                    formattedRelatedData.web.description?.[selectedLanguage] ||
                    "";
                  formattedRelatedData.web.shortDescription =
                    formattedRelatedData.web.shortDescription?.[
                      selectedLanguage
                    ] || "";
                }
              }
            }
            if (type === "app") {
              delete formattedRelatedData.web;
              if (formattedRelatedData.app) {
                if (formattedRelatedData.app) {
                  formattedRelatedData.app.title =
                    formattedRelatedData.app.title?.[selectedLanguage] || "";
                  formattedRelatedData.app.description =
                    formattedRelatedData.app.description?.[selectedLanguage] ||
                    "";
                  formattedRelatedData.app.shortDescription =
                    formattedRelatedData.app.shortDescription?.[
                      selectedLanguage
                    ] || "";
                }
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
      message: "Wisdom Publication Book is Fetched Successfully",
      bookData: response,
      relatedData: formattedRelatedList,
      reviewData: reviewList,
    });
  }
);

module.exports = {
  createBookList,
  getAllBookList,
  getSingleBookList,
  updateBookList,
  getPublicationBookListForUser,
  getSingleBookForUserBasedOnSlug,
};
