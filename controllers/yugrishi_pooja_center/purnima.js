const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const PoojaPurnimaModel = require("../../models/yugrishi_pooja_center/purnima");
const ErrorHandler = require("../../utils/errorHandler");

// Create Yugrishi Pooja Purnima List Controller 
exports.createPurnimaList = catchAsyncErrors(
    async (req, res, next) => {
        let {
            name,
            sequence,
            pooja,
            content,
        } = req.body;

        const existingPurnimaList = await PoojaPurnimaModel.findOne(
            {
                name: name,
            }
        );
        if (existingPurnimaList) {
            return next(
                new ErrorHandler(
                    "Pooja Purnima List is Already Exists with Provided Name"
                )
            );
        }

        const purnimaList = await PoojaPurnimaModel.create({
            name: name,
            pooja: pooja,
            content: content && content.parse(web),
            sequence: sequence,
        });

        res.status(200).json({
            success: true,
            purnimaList,
            message: "Yugrishi Pooja Purnima List is Created Successfully",
        });
    }
);

// Controller To Get Yugrishi Pooja Purnima List
exports.getPurnimaList = catchAsyncErrors(async (req, res, next) => {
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

    let purnimaList;
    if (req.query.exportData === "true") {
        purnimaList = await PoojaPurnimaModel.find(query).sort({ createdAt: -1 });
    } else {
        purnimaList = await PoojaPurnimaModel.find(query)
            .limit(limit)
            .skip(skip).sort({ createdAt: -1 });
    }
    const totalCount = await PoojaPurnimaModel.find(query).countDocuments();

    if (!purnimaList) {
        return next(
            new ErrorHandler("No Pooja Purnima List are Found or Fetched", 400)
        );
    }

    res.status(200).json({
        success: true,
        message: "All Pooja Purnima List is Fetched Successfully",
        purnimaList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalPurnimaList: totalCount,
    });
});

// Controller To Get the Single Yugrishi Purnima List
exports.getSinglePurnimaList = catchAsyncErrors(
    async (req, res, next) => {
        const url = req.protocol + "://" + req.get("host");
        const purnimaId = req.params.purnimaId;

        let existingpurnimaList = await purnimaListModel.findById(
            poojaId
        ).populate({
            path: "categories",
        }).populate({ path: "mainItems" }).populate({ path: "subItems" }).lean();

        if (!existingpurnimaList) {
            return new ErrorHandler("Yugrishi Pooja List Doesn't Existing or Found", 404);
        }


        // Create a mapping of mainItemId to its title/name
        const mainItemTitleMap = {};
        existingpurnimaList.mainItems.forEach((mainItem) => {
            mainItemTitleMap[mainItem._id.toString()] = mainItem.name; // Assuming mainItem has a 'name' field
        });

        // Modifying subItems with formatted names
        existingpurnimaList.subItems = existingpurnimaList.subItems.map((subItem) => {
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


        if (existingpurnimaList) {
            existingpurnimaList.desk_banner_image
                ? (existingpurnimaList.desk_banner_image = `${url}/public${existingpurnimaList?.desk_banner_image}`)
                : existingpurnimaList?.desk_banner_image;
            existingpurnimaList.mob_banner_image
                ? (existingpurnimaList.mob_banner_image = `${url}/public${existingpurnimaList?.mob_banner_image}`)
                : existingpurnimaList?.mob_banner_image;
            existingpurnimaList.thumbnail_image
                ? (existingpurnimaList.thumbnail_image = `${url}/public${existingpurnimaList?.thumbnail_image}`)
                : existingpurnimaList?.thumbnail_image;
        }

        res.status(200).json({
            success: true,
            message: "Yugrishi Pooja List is Fetched Successfully",
            YugrishipurnimaData: existingpurnimaList,
        });
    }
);

//Controller To Update Yugrishi Pooja List
exports.updatepurnimaList = catchAsyncErrors(async (req, res, next) => {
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
    const existingpurnimaList = await purnimaListModel.findById(
        poojaId
    );
    if (!existingpurnimaList) {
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
    if (title) existingpurnimaList.title = title;
    if (shortDescription)
        existingpurnimaList.shortDescription = shortDescription;
    if (active !== null && active !== undefined)
        existingpurnimaList.active = active;
    if (slug) existingpurnimaList.slug = slug;
    if (metaTitle) existingpurnimaList.metaTitle = metaTitle;
    if (metaDescription)
        existingpurnimaList.metaDescription = metaDescription;
    if (metaKeywords) existingpurnimaList.metaKeywords = metaKeywords;
    if (categories) existingpurnimaList.categories = categories;
    if (mainItems) existingpurnimaList.mainItems = mainItems;
    if (subItems) existingpurnimaList.subItems = subItems;
    if (sequence) existingpurnimaList.sequence = sequence;
    if (web) existingpurnimaList.web = JSON.parse(web);
    if (app) existingpurnimaList.app = JSON.parse(app);

    if (req.files) {
        const {
            thumbnail_image,
            desk_banner_image,
            mob_banner_image,
        } = req.files;
        if (thumbnail_image) {
            existingpurnimaList.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
        }
        if (desk_banner_image) {
            existingpurnimaList.desk_banner_image = `/images/${desk_banner_image[0]?.filename}`;
        }
        if (mob_banner_image) {
            existingpurnimaList.mob_banner_image = `/images/${mob_banner_image[0]?.filename}`;
        }
    }

    await existingpurnimaList.save();

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja List is Updated Successfully",
        existingpurnimaList,
    });
});