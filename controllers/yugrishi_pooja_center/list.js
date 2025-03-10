const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const PoojaCategoryModel = require("../../models/yugrishi_pooja_center/category");
const PoojaEventModel = require("../../models/yugrishi_pooja_center/event");
const { PoojaListModel, PoojaListFAQModel } = require("../../models/yugrishi_pooja_center/list");
const { getMatchingTagIds } = require("../../utils/configUtils/matchingTags");
const ErrorHandler = require("../../utils/errorHandler");

// Create Yugrishi Pooja List Controller 
exports.createPoojaList = catchAsyncErrors(
    async (req, res, next) => {
        let {
            title,
            shortDescription,
            slug,
            sequence,
            categories,
            mainItems,
            subItems,
            metaTitle,
            metaKeywords,
            metaDescription,
            web,
            app,
        } = req.body;

        // if (categories !== undefined) {
        //     if (categories) {
        //         categories = categories.split(",").filter(Boolean);
        //     } else {
        //         categories = [];
        //     }
        // }

        if (categories !== undefined) {
            if (typeof categories === "string") {
                categories = categories.trim();
            }
        }


        if (mainItems !== undefined) {
            if (mainItems) {
                mainItems = mainItems.split(",").filter(Boolean);
            } else {
                mainItems = [];
            }
        }
        if (subItems !== undefined) {
            if (subItems) {
                subItems = subItems.split(",").filter(Boolean);
            } else {
                subItems = [];
            }
        }


        let deskBannerImgURL;
        let mobBannerImgURL;
        let thumbnailImgURL;
        if (req.files) {
            const {
                desk_banner_image,
                mob_banner_image,
                thumbnail_image,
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
        }

        const existingPoojaList = await PoojaListModel.findOne(
            {
                title: title,
                slug: slug,
            }
        );
        if (existingPoojaList) {
            return next(
                new ErrorHandler(
                    "Pooja List is Already Exists with Provided Title or Slug"
                )
            );
        }

        const poojaList = await PoojaListModel.create({
            title: title,
            slug: slug,
            shortDescription: shortDescription,
            categories: categories,
            mainItems: mainItems,
            subItems: subItems,
            metaTitle: metaTitle,
            metaDescription: metaDescription,
            metaKeywords: metaKeywords,
            web: web && JSON.parse(web),
            app: app && JSON.parse(app),
            desk_banner_image: deskBannerImgURL,
            mob_banner_image: mobBannerImgURL,
            thumbnail_image: thumbnailImgURL,
            sequence: sequence,
        });

        res.status(200).json({
            success: true,
            poojaList,
            message: "Yugrishi Pooja List is Created Successfully",
        });
    }
);

// Controller To Get Yugrishi Pooja List
exports.getYugrishiPoojaList = catchAsyncErrors(async (req, res, next) => {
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

    let poojaList;
    if (req.query.exportData === "true") {
        poojaList = await PoojaListModel.find(query).populate({ path: "categories" }).populate({ path: "mainItems" }).populate({ path: "subItems" }).sort({ createdAt: -1 });
    } else {
        poojaList = await PoojaListModel.find(query).populate({ path: "categories" }).populate({ path: "mainItems" }).populate({ path: "subItems" })
            .limit(limit)
            .skip(skip).sort({ createdAt: -1 });
    }
    const totalCount = await PoojaListModel.find(query).countDocuments();

    if (!poojaList) {
        return next(
            new ErrorHandler("No Pooja List are Found or Fetched", 400)
        );
    }

    for (let poojaData of poojaList) {
        if (poojaData.desk_banner_image) {
            poojaData.desk_banner_image = `${url}public${poojaData.desk_banner_image}`;
        }
        if (poojaData.mob_banner_image) {
            poojaData.mob_banner_image = `${url}public${poojaData.mob_banner_image}`;
        }
        if (poojaData.thumbnail_image) {
            poojaData.thumbnail_image = `${url}public${poojaData.thumbnail_image}`;
        }
    }

    res.status(200).json({
        success: true,
        message: "All Pooja List is Fetched Successfully",
        poojaList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalPoojaList: totalCount,
    });
});

// Controller To Get the Single Yugrishi Pooja List
exports.getSingleYugrishiPoojaList = catchAsyncErrors(
    async (req, res, next) => {
        const url = req.protocol + "://" + req.get("host");
        const poojaId = req.params.poojaId;

        let existingPoojaList = await PoojaListModel.findById(
            poojaId
        ).populate({
            path: "categories",
        }).populate({ path: "mainItems" }).populate({ path: "subItems" }).lean();

        if (!existingPoojaList) {
            return new ErrorHandler("Yugrishi Pooja List Doesn't Existing or Found", 404);
        }


        // Create a mapping of mainItemId to its title/name
        const mainItemTitleMap = {};
        existingPoojaList.mainItems.forEach((mainItem) => {
            mainItemTitleMap[mainItem._id.toString()] = mainItem.name; // Assuming mainItem has a 'name' field
        });

        // Modifying subItems with formatted names
        existingPoojaList.subItems = existingPoojaList.subItems.map((subItem) => {
            // Check if subItem.mainItems is an array
            if (Array.isArray(subItem.mainItems)) {  // Fix: Use mainItems instead of mainItem
                // Get the titles of associated mainItems
                const mainItemTitles = subItem.mainItems
                    .map((id) => mainItemTitleMap[id.toString()] || null)
                    .filter((name) => name !== null); // Remove null values

                return {
                    ...subItem,
                    name: mainItemTitles.length > 0
                        ? `(${mainItemTitles.join(", ")}) ${subItem.name}` // Format name
                        : subItem.name,
                };
            }

            return subItem; // Return as is if mainItems is not an array
        });


        if (existingPoojaList) {
            existingPoojaList.desk_banner_image
                ? (existingPoojaList.desk_banner_image = `${url}/public${existingPoojaList?.desk_banner_image}`)
                : existingPoojaList?.desk_banner_image;
            existingPoojaList.mob_banner_image
                ? (existingPoojaList.mob_banner_image = `${url}/public${existingPoojaList?.mob_banner_image}`)
                : existingPoojaList?.mob_banner_image;
            existingPoojaList.thumbnail_image
                ? (existingPoojaList.thumbnail_image = `${url}/public${existingPoojaList?.thumbnail_image}`)
                : existingPoojaList?.thumbnail_image;
        }

        res.status(200).json({
            success: true,
            message: "Yugrishi Pooja List is Fetched Successfully",
            YugrishiPoojaData: existingPoojaList,
        });
    }
);

//Controller To Update Yugrishi Pooja List
exports.updatePoojaList = catchAsyncErrors(async (req, res, next) => {
    const poojaId = req.params.poojaId;
    let {
        title,
        shortDescription,
        slug,
        sequence,
        categories,
        mainItems,
        subItems,
        metaTitle,
        metaKeywords,
        metaDescription,
        web,
        app,
        active,
    } = req.body;

    // Fetch the existing Pooja List
    const existingPoojaList = await PoojaListModel.findById(
        poojaId
    );
    if (!existingPoojaList) {
        return next(new ErrorHandler("Existing Pooja List is Not Found", 400));
    }

    if (categories !== undefined) {
        if (typeof categories === "string") {
            categories = categories.trim();
        }
    }

    if (mainItems !== undefined) {
        if (mainItems) {
            mainItems = mainItems.split(",").filter(Boolean);
        } else {
            mainItems = [];
        }
    }
    if (subItems !== undefined) {
        if (subItems) {
            subItems = subItems.split(",").filter(Boolean);
        } else {
            subItems = [];
        }
    };



    // Update Pooja List Details 
    if (title) existingPoojaList.title = title;
    if (shortDescription)
        existingPoojaList.shortDescription = shortDescription;
    if (active !== null && active !== undefined)
        existingPoojaList.active = active;
    if (slug) existingPoojaList.slug = slug;
    if (metaTitle) existingPoojaList.metaTitle = metaTitle;
    if (metaDescription)
        existingPoojaList.metaDescription = metaDescription;
    if (metaKeywords) existingPoojaList.metaKeywords = metaKeywords;
    if (categories) existingPoojaList.categories = categories;
    if (mainItems) existingPoojaList.mainItems = mainItems;
    if (subItems) existingPoojaList.subItems = subItems;
    if (sequence) existingPoojaList.sequence = sequence;
    if (web) existingPoojaList.web = JSON.parse(web);
    if (app) existingPoojaList.app = JSON.parse(app);

    if (req.files) {
        const {
            thumbnail_image,
            desk_banner_image,
            mob_banner_image,
        } = req.files;
        if (thumbnail_image) {
            existingPoojaList.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
        }
        if (desk_banner_image) {
            existingPoojaList.desk_banner_image = `/images/${desk_banner_image[0]?.filename}`;
        }
        if (mob_banner_image) {
            existingPoojaList.mob_banner_image = `/images/${mob_banner_image[0]?.filename}`;
        }
    }

    await existingPoojaList.save();

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja List is Updated Successfully",
        existingPoojaList,
    });
});


// Pooja Specific FAQ Controllers 
exports.createPoojaSpecificFAQ = catchAsyncErrors(async (req, res, next) => {
    const poojaId = req.params.poojaId;
    const { regards, faq, sequence } = req.body;
    const poojaSpecificFAQ = await PoojaListFAQModel.create({
        regards: regards,
        pooja: poojaId,
        faq: faq ? JSON.parse(faq) : undefined,
        sequence: sequence,
        active: req.body.active
    })
    res.status(200).json({
        success: true,
        message: "FAQ List is Created Successfully",
        poojaSpecificFaq: poojaSpecificFAQ,
    });
});


// Controller To Pooja Specific FAQ's
exports.getPoojaSpecificFAQList = catchAsyncErrors(async (req, res, next) => {
    const poojaId = req.params.poojaId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const skip = (page - 1) * limit;

    let query = {
        pooja: poojaId
    };
    if (req.query.field && req.query.text) {
        const field = req.query.field;
        query[field] = { $regex: req.query.text, $options: "i" };
    }

    if (req.query.active) {
        query.active = req.query.active === "true";
    }

    let poojaSpecificFAQList;
    if (req.query.exportData === "true") {
        poojaSpecificFAQList = await PoojaListFAQModel.find(query);
    } else {
        poojaSpecificFAQList = await PoojaListFAQModel.find(query)
            .limit(limit)
            .skip(skip);
    }
    const totalCount = await PoojaListFAQModel.find(query).countDocuments();

    if (!poojaSpecificFAQList) {
        return next(
            new ErrorHandler("No yugrishi Pooja FAQ are Found to Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All Yugrishi Pooja Specific FAQ is Fetched Successfully",
        poojaSpecificFAQList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalPoojaFaq: totalCount,
    });
});

// Controller To Get the Pooja Specific FAQ
exports.getSinglePoojaSpecificFaq = catchAsyncErrors(
    async (req, res, next) => {
        const YugrishiFaqId = req.params.id;
        const existingYugrishiPoojaFaq = await PoojaListFAQModel.findById(YugrishiFaqId)

        if (!existingYugrishiPoojaFaq) {
            return new ErrorHandler("  Yugrishi FAQ Doesn't Existing or Found", 404);
        }

        res.status(200).json({
            success: true,
            message: "  YugrishiPooja is Fetched Successfully",
            YugrishiFaqData: existingYugrishiPoojaFaq,
        });
    }
);

//Controller To Update yugrishi Pooja FAQ
exports.updatePoojaSpecificFaq = catchAsyncErrors(async (req, res, next) => {
    const poojaId = req.params.poojaId;
    const faqId = req.params.faqId;
    let {
        regards,
        sequence,
        faq,
        active
    } = req.body;

    // Fetch the existing Pooja Specific FAQ 
    const existingPoojaSpecificFaq = await PoojaListFAQModel.findById(faqId);
    if (!existingPoojaSpecificFaq) {
        return next(new ErrorHandler("Pooja Specific Faq is Not Found", 400));
    }

    // Update Category details
    if (regards) existingPoojaSpecificFaq.regards = regards;
    if (active !== null && active !== undefined) existingPoojaSpecificFaq.active = active
    if (sequence) existingPoojaSpecificFaq.sequence = sequence;
    if (faq) existingPoojaSpecificFaq.faq = JSON.parse(faq);

    await existingPoojaSpecificFaq.save();

    res.status(200).json({
        success: true,
        message: "Faq is Updated Successfully",
        existingPoojaSpecificFaq,
    });
});

// Controller To Get the Pooja List Based on the Selected Langugae, Type and Filter Query For User
exports.getPoojaListForUser = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const type = req.query.type ?? "web";

    const skip = (page - 1) * limit;

    let query = { "active": true, [`${type}.active`]: true };

    if (req.query.tags) {
        query.tags = { $in: req.query.tags.split(",").map(tag => tag.trim()) };
    }

    let categoryFilter = [];

    if (req.query.categoryId) {
        const categoryId = req.query.categoryId.trim();
        categoryFilter.push(categoryId);

        // Fetch the category type of the selected categoryId
        const selectedCategory = await PoojaCategoryModel.findById(categoryId);

        if (!selectedCategory) {
            return res.status(200).json({ success: true, message: "No data available", poojaList: [] });
        }

        // If selected category is 'reference' and contentType is 'occasion', return no data
        if (selectedCategory.type === "reference" && req.query.contentType === "occasion") {
            return res.status(200).json({ success: true, message: "No data available", poojaList: [] });
        }
    }

    if (req.query.contentType) {

        // Get categories that match the contentType
        const matchingCategories = await getMatchingPoojaCategoryType(req.query.contentType, type);

        if (matchingCategories.length === 0) {
            return res.status(200).json({ success: true, message: "No data available", poojaList: [] });
        }

        if (req.query.categoryId) {
            categoryFilter = categoryFilter.filter(catId => matchingCategories.includes(catId));

            if (categoryFilter.length === 0) {
                categoryFilter.push(req.query.categoryId);
            }
        } else {
            categoryFilter = matchingCategories;
        }
    }

    if (categoryFilter.length > 0) {
        query.categories = { $in: categoryFilter };
    }

    // Handle search text for title and tags
    if (req.query.text) {
        const textSearch = req.query.text.trim();
        const titleField = `${type}.title.${selectedLanguage}`;
        const matchingTagIds = await getMatchingTagIds(textSearch, selectedLanguage);

        query.$or = [
            { [titleField]: { $regex: new RegExp(textSearch, "i") } },
            { tags: { $in: matchingTagIds } }
        ];
    }

    let sortvalue = { sequence: 1 }
    if (req.query.sort === "atoz") {
        sortvalue = { [`${type}.title.${selectedLanguage}`]: 1 }
    } else if (req.query.sort === "ztoa") {
        sortvalue = { [`${type}.title.${selectedLanguage}`]: -1 }
    } else if (req.query.sort === "newest") {
        sortvalue = { createdAt: -1 }
    } else if (req.query.sort === "oldest") {
        sortvalue = { createdAt: 1 }
    }

    // Pooja List Fetch Start
    let poojaList = await PoojaListModel.find(query).populate({
        path: "categories",
    }).sort(sortvalue);

    const totalCount = await PoojaListModel.find(query).countDocuments();

    if (!poojaList) {
        return next(
            new ErrorHandler("No Yugrishi Pooja List are Found to Fetched", 400)
        );
    }

    // Validate the Each Category and Tags Status is True For Yugrishi Pooja List
    const filteredPoojaList = poojaList.filter((pooja) => {
        const areAllCategoriesActive = pooja.categories.active;
        return areAllCategoriesActive;
    });

    const formattedPoojaList = filteredPoojaList.map((poojaData) => {
        const formattedData = { ...poojaData._doc };
        if (type === "web") {
            delete formattedData.app;
            if (poojaData.web) {
                if (poojaData.web) {
                    formattedData.web.title = poojaData.web.title?.[selectedLanguage] || "";
                    formattedData.web.description = poojaData.web.description?.[selectedLanguage] || "";
                    formattedData.web.shortDescription = poojaData.web.shortDescription?.[selectedLanguage] || "";
                    formattedData.web.cardShortDescription = poojaData.web.cardShortDescription?.[selectedLanguage] || "";
                }
            }
        }
        if (type === "app") {
            delete formattedData.web;
            if (poojaData.app) {
                if (poojaData.app) {
                    formattedData.app.title = poojaData.app.title?.[selectedLanguage] || "";
                    formattedData.app.description = poojaData.app.description?.[selectedLanguage] || "";
                    formattedData.app.shortDescription = poojaData.app.shortDescription?.[selectedLanguage] || "";
                    formattedData.app.cardShortDescription = poojaData.app.cardShortDescription?.[selectedLanguage] || "";
                }
            }
        }
        return formattedData;
    });

    for (let poojaData of formattedPoojaList) {
        if (poojaData.desk_banner_image) {
            poojaData.desk_banner_image = `${url}public${poojaData.desk_banner_image}`;
        }
        if (poojaData.mob_banner_image) {
            poojaData.mob_banner_image = `${url}public${poojaData.mob_banner_image}`;
        }
        if (poojaData.thumbnail_image) {
            poojaData.thumbnail_image = `${url}public${poojaData.thumbnail_image}`;
        }
    }

    // Apply pagination
    const paginatedList = formattedPoojaList.slice(skip, skip + limit);

    res.status(200).json({
        success: true,
        message: "All Yugrishi Pooja Book List is Fetched Successfully",
        yugrishiPoojaList: paginatedList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalPoojaCount: totalCount,
    });
});


// Controller To Get the Single Pooja List Based on the Selected Langugae and Type For User
exports.getSinglePoojaDetailsForUser = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const type = req.query.type ?? "web";
    const selectedLanguage = req.query.selectedLanguage ?? "en";
    const poojaSlug = req.params.poojaSlug;

    let response = null;
    let poojaSpecificFAQ = [];

    const existingPoojaList =
        await PoojaListModel.findOne({ slug: poojaSlug, active: true }).populate({
            path: "categories",
        }).populate({
            path: "mainItems"
        }).populate({
            path: "subItems"
        });

    if (!existingPoojaList) {
        return new ErrorHandler(
            "Yugrishi Pooja List Doesn't Existing or Found",
            404
        );
    }

    // Found the Existing Pooja Specific FAQ List
    const existingPoojaFAQList = await PoojaListFAQModel.find({ pooja: existingPoojaList?._id, active: true }).sort({ sequnece: 1 });

    if (Array.isArray(existingPoojaFAQList) && existingPoojaFAQList?.length > 0) {
        poojaSpecificFAQ = existingPoojaFAQList?.map((poojaFAQData) => {
            return {
                ...poojaFAQData._doc,
                faq: {
                    question: poojaFAQData?.faq?.question[selectedLanguage] || '',
                    answer: poojaFAQData?.faq?.answer[selectedLanguage] || ''
                }
            }
        })
    }

    if (existingPoojaList) {
        const formattedData = { ...existingPoojaList._doc }
        if (type === "web") {
            delete formattedData.app
            if (formattedData.web) {
                formattedData.web.title = formattedData.web.title?.[selectedLanguage] || "";
                formattedData.web.description = formattedData.web.description?.[selectedLanguage] || "";
                formattedData.web.shortDescription = formattedData.web.shortDescription?.[selectedLanguage] || "";
                formattedData.web.cardShortDescription = formattedData.web.cardShortDescription?.[selectedLanguage] || "";
            }
        }
        if (type === "app") {
            delete formattedData.web;
            if (formattedData.app) {
                formattedData.app.title = formattedData.app.title?.[selectedLanguage] || "";
                formattedData.app.description = formattedData.app.description?.[selectedLanguage] || "";
                formattedData.app.shortDescription = formattedData.app.shortDescription?.[selectedLanguage] || "";
                formattedData.app.cardShortDescription = poojaData.app.cardShortDescription?.[selectedLanguage] || "";
            }
        }

        // **Construct the itemsList array**
        formattedData.itemsList = formattedData.mainItems.map(mainItem => {
            return {
                ...mainItem._doc,
                content: {
                    title: mainItem.content?.title[selectedLanguage] || "",
                    shortDescription: mainItem.content?.shortDescription[selectedLanguage] || "",
                    description: mainItem.content?.description[selectedLanguage] || "",
                },
                subItems: formattedData.subItems
                    .filter(subItem => subItem.mainItems.some(id => id.toString() === mainItem._id.toString()))
                    .map(subItem => ({
                        ...subItem._doc,
                        content: {
                            title: subItem.content?.title[selectedLanguage] || "",
                            shortDescription: subItem.content?.shortDescription[selectedLanguage] || "",
                            description: subItem.content?.description[selectedLanguage] || "",
                        }
                    }))
            };
        });

        // Remove `mainItems` and `subItems` as they're now inside `itemsList`
        delete formattedData.mainItems;
        delete formattedData.subItems;

        formattedData.desk_banner_image = formattedData.desk_banner_image
            ? `${url}public${formattedData.desk_banner_image}`
            : formattedData.desk_banner_image;

        formattedData.mob_banner_image = formattedData.mob_banner_image
            ? `${url}public${formattedData.mob_banner_image}`
            : formattedData.mob_banner_image;

        formattedData.thumbnail_image = formattedData.thumbnail_image
            ? `${url}public${formattedData.thumbnail_image}`
            : formattedData.thumbnail_image;

        if (formattedData?.categories) {
            let newCategory = { ...formattedData?.categories._doc };

            // Explicitly delete the opposite type field
            if (type === "web") {
                delete newCategory.app;
            } else if (type === "app") {
                delete newCategory.web;
            }

            // Add selected language data
            newCategory[type] = {
                title: newCategory?.[type]?.title?.[selectedLanguage] || '',
                description: newCategory?.[type]?.description?.[selectedLanguage] || '',
                shortDescription: newCategory?.[type]?.shortDescription?.[selectedLanguage] || ''
            };

            formattedData.categories = newCategory;
        };

        response = formattedData;
    }


    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja List is Fetched Successfully",
        poojaData: response,
        poojaSpecificFAQ: poojaSpecificFAQ,
    });
}
);

// Helper Function to get Type based Categories Id for Pooja List 
const getMatchingPoojaCategoryType = async (contentType, type) => {
    const matchingCategoryType = await PoojaCategoryModel.find({ type: contentType, active: true, [`${type}.active`]: true });
    return matchingCategoryType?.map((matchCat) => matchCat._id);
}


