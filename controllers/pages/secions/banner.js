const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const Banner = require("../../../models/pages/sections/banner");
const { cleanLocalPath} = require("../../../utils/configUtils/cleanPathURL");
const ErrorHandler = require("../../../utils/errorHandler");

exports.createOrUpdateBanner = catchAsyncErrors(
    async (req, res, next) => {
      let { web } = req.body;
  
      if (web) {
        web = JSON.parse(web);
      }
  
      const cleanedWebImages = {
        background_img: cleanLocalPath(web?.web_images?.background_img),
        meditation_img: cleanLocalPath(web?.web_images?.meditation_img),
        right_image: cleanLocalPath(web?.web_images?.right_image),
        single_image: cleanLocalPath(web?.web_images?.single_image),
        maharaj_ji_img: cleanLocalPath(web?.web_images?.maharaj_ji_img),
        laptop: cleanLocalPath(web?.web_images?.laptop),
      };
  
      const banner = await Banner.findOneAndUpdate(
        {},
        {
          $set: {
            web: {
              web_images: cleanedWebImages,
              title: web?.title,
              sub_title: web?.sub_title,
              description: web?.description,
              right_content: web?.right_content,
              single_content: web?.single_content,
              mharaj_name: web?.mharaj_name,
            },
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
  
      res.status(200).json({
        success: true,
        message: "Banner Updated Successfully",
        data: banner,
      });
    }
);

exports.getBanner = catchAsyncErrors(async (req, res, next) => {
    const url = process.env.SERVER_URL;
  
  
    // language : 'en' or 'hi'
    const banner = await Banner.findOne({});
    if (!banner) {
      return next(
        new ErrorHandler("NO banner is Found or Fetched", 404)
      );
    }
  
    if (banner.web.web_images) {
      if (banner.web.web_images.background_img) {
        banner.web.web_images.background_img = `${url}public${banner.web.web_images.background_img}`;
      }
      if (banner.web.web_images.meditation_img) {
        banner.web.web_images.meditation_img = `${url}public${banner.web.web_images.meditation_img}`;
      }
      if (banner.web.web_images.right_image) {
        banner.web.web_images.right_image = `${url}public${banner.web.web_images.right_image}`;
      }
      if (banner.web.web_images.single_image) {
        banner.web.web_images.single_image = `${url}public${banner.web.web_images.single_image}`;
      }
      if (banner.web.web_images.maharaj_ji_img) {
        banner.web.web_images.maharaj_ji_img = `${url}public${banner.web.web_images.maharaj_ji_img}`;
      }
      if (banner.web.web_images.laptop) {
        banner.web.web_images.laptop = `${url}public${banner.web.web_images.laptop}`;
      }
    }
  
  
    res.status(200).json({
      success: true,
      message: "Publication Config JeevanSanchetna Data is Fetched Successfully",
      data: banner,
    });
});

exports.getBannerForUser = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;
  const language = req.query.selectedLanguage || "en"; 
  const banner = await Banner.findOne({});
  if (!banner) {
    return next(
      new ErrorHandler("NO banner is Found or Fetched", 404)
    );
  }

  // Format image URLs
  const backgroundImage = banner.web.web_images?.background_img
    ? `${url}public${banner.web.web_images.background_img}`
    : null;
  const meditationImage = banner.web.web_images?.meditation_img
    ? `${url}public${banner.web.web_images.meditation_img}`
    : null;
  const rightImage = banner.web.web_images?.right_image
    ? `${url}public${banner.web.web_images.right_image}`
    : null;
  const singleImage = banner.web.web_images?.single_image
    ? `${url}public${banner.web.web_images.single_image}`
    : null;
  const maharajiImage = banner.web.web_images?.maharaj_ji_img
    ? `${url}public${banner.web.web_images.maharaj_ji_img}`
    : null;
  const laptop = banner.web.web_images?.laptop
    ? `${url}public${banner.web.web_images.laptop}`
    : null;

  // Return simplified data structure with both desk and mob in web
  const formattedData = {
      title: banner.web.title[language],
      sub_title: banner.web.sub_title[language],
      description: banner.web.description[language],
      right_content: banner.web.right_content[language],
      single_content: banner.web.single_content[language],
      mharaj_name: banner.web.mharaj_name[language],
      images: {
        backgroundImage,
        meditationImage,
        rightImage,
        singleImage,
        maharajiImage,
        laptop,
      },
  };

  res.status(200).json({
    success: true,
    message: "Data is Fetched Successfully",
    data: formattedData, // Simplified structure returned
  });
});