const catchAsyncErrors = require("../middlewares/catchAsyncErrors");

exports.uploadFiles = catchAsyncErrors(async (req, res, next) => {
  console.log("The UploadFile Controller is Called", req.files);
  const { audiofile, imagefile, file } = req.files;

  let result = {};
  if (audiofile && audiofile[0]?.filename) {
    result.audioFileUrl = `/audio/${audiofile[0].filename}`;
  }
  if (imagefile && imagefile[0]?.filename) {
    result.imageFileUrl = `/images/${imagefile[0].filename}`;
  }
  if (file && file[0].filename) {
    result.fileUrl = `/others/${file[0].filename}`;
  }

  res.status(200).json({
    success: true,
    message: "File is Uploaded Successfully",
    result,
  });
});
