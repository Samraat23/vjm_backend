const catchAsyncErrors = require("../../middlewares/catchAsyncErrors");
const YoutubeShorts = require("../../models/wisdom/youtubeShorts");
const ErrorHandler = require("../../utils/errorHandler");

exports.createYoutubeShortsList = catchAsyncErrors(async (req, res, next) => {
    let {  
        title,
        youtube_link,
        active, 
        thumbnail_image, 
        sequence,
    } = req.body;

    let thumbnailImgURL;

    if (req.files) {

        const {thumbnail_image} = req.files;
        if (thumbnail_image) {
            thumbnailImgURL = `/images/${thumbnail_image[0]?.filename}`;
        }

    }

    // Create new YoutubeShorts
    const youtubeShorts = await YoutubeShorts.create({

        title: title && JSON.parse(title),
        youtube_link,
        active,
        sequence,
        thumbnail_image: thumbnailImgURL,
    });

    res.status(201).json({
        success: true,
        message: "YoutubeShorts created successfully",
        data: youtubeShorts,
    });

});


exports.getYoutubeShorts = catchAsyncErrors(async (req, res, next) => {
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

    let youtubeShortsList;
    if (req.query.exportData === "true") {
        youtubeShortsList = await YoutubeShorts.find(query);
    } else {
        youtubeShortsList = await YoutubeShorts.find(query)
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });
    }

    const totalCount = await YoutubeShorts.countDocuments(query);

    if (!youtubeShortsList || youtubeShortsList.length === 0) {
        return next(new ErrorHandler("No youtubeShortss found.", 404));
    }

    for (let youtubeShorts of youtubeShortsList) {
        if (youtubeShorts.thumbnail_image) {
            youtubeShorts.thumbnail_image = `${url}public${youtubeShorts.thumbnail_image}`;
        }
    }

    res.status(200).json({
        success: true,
        message: "YoutubeShorts data fetched successfully.",
        youtubeShortsList,
        currentPage: page,
        limit: limit,
        skip: skip,
        totalPage: Math.ceil(totalCount / limit),
        totalYoutubeShorts: totalCount,
    });
});


exports.getSingleYoutubeShorts = catchAsyncErrors(async (req, res, next) => {
    console.log("this is a req data youtube",req.body)
    const url = process.env.SERVER_URL;
    const youtubeShortsId = req.params.youtubeShortsId;

    const existingYoutubeShorts = await YoutubeShorts.findById(youtubeShortsId).lean()

    if (!existingYoutubeShorts) {
        return next(new ErrorHandler("YoutubeShorts Doesn't Exist or Not Found", 404));
    }
    // Construct full image URLs
    if (existingYoutubeShorts.thumbnail_image) {
        existingYoutubeShorts.thumbnail_image = `${url}public${existingYoutubeShorts.thumbnail_image}`;
    }

    console.log("existingYoutubeShorts",existingYoutubeShorts)

    res.status(200).json({
        success: true,
        message: "YoutubeShorts Data Fetched Successfully",
        youtubeShortsData: existingYoutubeShorts,
    });
});


exports.updateYoutubeShorts = catchAsyncErrors(async (req, res,next) => {
    const youtubeShortsId = req.params.youtubeShortsId;
    let {
    title,
    youtube_link, 
    active,
    thumbnail_image, 
    sequence,
   } = req.body;

   const existingYoutubeShorts = await YoutubeShorts.findById(youtubeShortsId);
    if (!existingYoutubeShorts) {
        return next(new ErrorHandler("Category Not Found", 400));
    }

    // Update Category details
  if (youtube_link) existingYoutubeShorts.youtube_link = youtube_link;
  if (sequence) existingYoutubeShorts.sequence = sequence;
  if (title) existingYoutubeShorts.title = JSON.parse(title);
  if (active) existingYoutubeShorts.active = active;

  if (req.files){

    const { thumbnail_image} = req.files;
    if (thumbnail_image) {
        existingYoutubeShorts.thumbnail_image = `/images/${thumbnail_image[0]?.filename}`;
    }
  }

  await existingYoutubeShorts.save();

  res.status(200).json({
    success: true,
    message: "YoutubeShorts is Update Successfully",
    existingYoutubeShorts,
  })
})


exports.getAllYoutubeShortsListForUser = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
    const type = req.query.type || "web";
    const selectedLanguage = req.query.selectedLanguage || "en";

    const generateImageUrl = (imgPath) => (imgPath ? `${url}public${imgPath}` : null);

    // Query to fetch active featured stories based on type
    const query = { active: true };

    // Fetch Featured Stories sorted by latest createdAt
    const youtubeShortsList = await YoutubeShorts.find(query).sort({ sequence: 1 });

    if (!youtubeShortsList.length) {
        return next(new ErrorHandler("No Featured Stories Found", 404));
    }

    // Format response data
    const formattedStoriesList = youtubeShortsList.map((story) => {
        console.log("kackjans", story);
        let formattedData = {
            thumbnail_image: generateImageUrl(story?.thumbnail_image),
            title: story.title?.[selectedLanguage] || "",
            youtube_link: story.youtube_link || "",
        };
        console.log("kasckacabjcnacnk", formattedData)
        return formattedData;
    });

    res.status(200).json({
        success: true,
        message: "News Featured Stories data fetched successfully",
        data: formattedStoriesList,
    });
});