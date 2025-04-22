const catchAsyncErrors = require("@middlewares/catchAsyncErrors");
const { getFullS3Url } = require("@utils/generateS3FullURL");

const uploadFiles = catchAsyncErrors(async (req, res, next) => {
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

const uploadAWSFiles = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const { audiofile, imagefile, file, quill_image } = req.files;

  let result = {};

  if (audiofile && audiofile[0]) {
    result.audioFileUrl =
      audiofile[0].key || `/audios/${audiofile[0].filename}`;
  }
  if (imagefile && imagefile[0]) {
    result.imageFileUrl =
      imagefile[0].key || `/images/${imagefile[0].filename}`;
  }
  if (file && file[0]) {
    result.fileUrl = file[0].key || `/images/${file[0].filename}`;
  }
  if (quill_image && quill_image[0]) {
    result.quill_image =
      quill_image[0].key || `/images/${quill_image[0].filename}`;
  }

  if (result.quill_image) {
    result.quillImgURL = result.quill_image.startsWith("https")
      ? await getFullS3Url(result.quill_image)
      : `${url}public${result.quill_image}`;
  }

  res.status(200).json({
    success: true,
    message: "File is Uploaded Successfully",
    result,
  });
});

module.exports = {
  uploadFiles,
  uploadAWSFiles,
};
