const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const PoojaPurnimaModel = require("../../models/yugrishi_pooja_center/purnima");
const ErrorHandler = require("../../utils/errorHandler");

// Create Yugrishi Pooja Purnima List Controller 
exports.createPurnimaList = catchAsyncErrors(
    async (req, res, next) => {
        let {
            name,
            sequence,
            date,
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
            date: new Date(Number(date)),
            sequence: sequence,
            content: content && JSON.parse(content),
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
        purnimaList = await PoojaPurnimaModel.find(query).sort({ createdAt: -1 }).populate({ path: "pooja" });
    } else {
        purnimaList = await PoojaPurnimaModel.find(query).populate({ path: "pooja" })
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
        const purnimaId = req.params.purnimaId;

        let existingPurnimaList = await PoojaPurnimaModel.findById(
            purnimaId
        ).populate({
            path: "pooja"
        }).lean();

        if (!existingPurnimaList) {
            return new ErrorHandler("Yugrishi Pooja List Doesn't Existing or Found", 404);
        }

        res.status(200).json({
            success: true,
            message: "Yugrishi Purnima List is Fetched Successfully",
            YugrishipurnimaData: existingPurnimaList,
        });
    }
);

//Controller To Update Yugrishi Purnima List
exports.updatePurnimaList = catchAsyncErrors(async (req, res, next) => {
    const purnimaId = req.params.purnimaId;
    let {
        name,
        sequence,
        pooja,
        date,
        content,
        active,
    } = req.body;

    // Fetch the existing Pooja List
    const existingPurnimaList = await PoojaPurnimaModel.findById(
        purnimaId
    );
    if (!existingPurnimaList) {
        return next(new ErrorHandler("Existing Pooja Purnima List is Not Found", 400));
    }

    if (pooja !== undefined) {
        if (typeof pooja === "string") {
            pooja = pooja.trim();
        }
    }


    // Update Pooja Purnima List Details 
    if (name) existingPurnimaList.name = name;
    if (active !== null && active !== undefined)
        existingPurnimaList.active = active;
    if (pooja) existingPurnimaList.pooja = pooja;
    if (date) existingPurnimaList.date = new Date(Number(date));
    if (sequence) existingPurnimaList.sequence = sequence;
    if (content) existingPurnimaList.content = JSON.parse(content);

    await existingPurnimaList.save();

    res.status(200).json({
        success: true,
        message: "Yugrishi Pooja Purnima List is Updated Successfully",
        existingPurnimaList,
    });
});