const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const AWSModel = require("../models/awsModel");
const ErrorHandler = require("../utils/errorHandler");
const { getFullS3Url } = require("../utils/generateS3FullURL");


const awsController = catchAsyncErrors(async (req, res, next) => {
    const { name } = req.body;
    const { image } = req.files;

    console.log("The image value is:", image[0]?.key)
    const aws = await AWSModel.create({
        name: name,
        image: image ? image[0].key : ''
    })

    await aws.save();
    res.status(200).json({
        success: true,
        message: "File is Uploaded SuccessFully",
        aws
    })
})


const getPrivateBucketObj = catchAsyncErrors(async (req, res, next) => {
    const id = req.params.id;

    const existingAWS = await AWSModel.findById(id);
    if (!existingAWS) {
        return next(new ErrorHandler("No AWS Data is Found or Fetched",))
    }

    if (existingAWS?.image) {
        existingAWS.image = await getFullS3Url(existingAWS?.image)
    }

    res.status(200).json({
        success: true,
        message: "Signed URL is fetched Successfully",
        existingAWS
    })
})

module.exports = {
    awsController,
    getPrivateBucketObj,
}