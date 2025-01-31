const catchAsyncErrors = require("../middlewares/catchAsyncErrors");

exports.uploadFiles = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const { audiofile, imagefile, file, quill_image } = req.files;

  let result = {};
  if (audiofile && audiofile[0]?.filename) {
    result.audioFileUrl = `/audios/${audiofile[0].filename}`;
  }
  if (imagefile && imagefile[0]?.filename) {
    result.imageFileUrl = `/images/${imagefile[0].filename}`;
  }
  if (file && file[0].filename) {
    result.fileUrl = `/images/${file[0].filename}`;
  }

  if (quill_image && quill_image[0]?.filename) {
    result.quill_image = `/images/${quill_image[0].filename}`;
  }

  if (result.quill_image) {
    result.quillImgURL = `${url}public${result.quill_image}`;
  }

  res.status(200).json({
    success: true,
    message: "File is Uploaded Successfully",
    result,
  });
});
