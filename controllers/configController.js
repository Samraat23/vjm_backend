const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const { WisdomPageConfig, WisdomPrayerConfig, WisdomDetailsConfig, WisdomCategoryConfig, WisdomPodcastPageConfig } = require("../models/configModel");

exports.createOrUpdateWisdomPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const testingWebImage = web.web_images;

    console.log("The Web_Images value is:", testingWebImage);
    const testingDeskImg = testingWebImage.desk_banner_image;
    console.log("The testingDeskImg value is:", testingDeskImg.split("public")[1]);


    const wisdomPageConfig = await WisdomPageConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          web: {
            web_images: {
              desk_banner_image: web?.web_images?.desk_banner_image,
              mob_banner_image: web?.web_images?.mob_banner_image,
            },
            desk: {
              title: web?.desk?.title,
              description: web?.desk?.description,
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
            },
          },
          app: {
            app_image: {
              app_banner_image: app?.app_image?.app_banner_image,
            },
            title: app?.title,
            description: app?.description,
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Wisdom Page Configuration Updated Successfully",
      data: wisdomPageConfig,
    });
  }
);

exports.getWisdomPageConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const wisdomPage = await WisdomPageConfig.findOne({});
  if (!wisdomPage) {
    return next(
      new ErrorHandler("NO Wisdom Page Config is Found or Fetched", 404)
    );
  }


  if (wisdomPage.web.web_images) {
    if (wisdomPage.web.web_images.desk_banner_image) {
      wisdomPage.web.web_images.desk_banner_image = `${url}public${wisdomPage.web.web_images.desk_banner_image}`;
    }
    if (wisdomPage.web.web_images.mob_banner_image) {
      wisdomPage.web.web_images.mob_banner_image = `${url}public${wisdomPage.web.web_images.mob_banner_image}`;
    }
  }

  if (wisdomPage.app.app_images.app_banner_image) {
    wisdomPage.app.app_images.app_banner_image = `${url}public${wisdomPage.app.app_images.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Page Data is Fetched Successfully",
    wisdomPageData: wisdomPage,
  });
});




exports.createOrUpdateWisdomPrayerConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const wisdomPrayerConfig = await WisdomPrayerConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          web: {
            web_images: {
              desk_banner_image: web?.web_images?.desk_banner_image,
              mob_banner_image: web?.web_images?.mob_banner_image,
            },
            desk: {
              title: web?.desk?.title,
              description: web?.desk?.description,
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
            },
          },
          app: {
            app_image: {
              app_banner_image: app?.app_image?.app_banner_image,
            },
            title: app?.title,
            description: app?.description,
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Wisdom Prayer Configuration Updated Successfully",
      data: wisdomPrayerConfig,
    });
  }
);

exports.getWisdomPrayerConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const wisdomPrayer = await WisdomPrayerConfig.findOne({});
  if (!wisdomPrayer) {
    return next(
      new ErrorHandler("NO Wisdom Prayer Config is Found or Fetched", 404)
    );
  }

  if (wisdomPrayer.web.web_images) {
    if (wisdomPrayer.web.web_images.desk_banner_image) {
      wisdomPrayer.web.web_images.desk_banner_image = `${url}public${wisdomPrayer.web.web_images.desk_banner_image}`;
    }
    if (wisdomPrayer.web.web_images.mob_banner_image) {
      wisdomPrayer.web.web_images.mob_banner_image = `${url}public${wisdomPrayer.web.web_images.mob_banner_image}`;
    }
  }

  if (wisdomPrayer.app.app_images.app_banner_image) {
    wisdomPrayer.app.app_images.app_banner_image = `${url}public${wisdomPrayer.app.app_images.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Prayer Data is Fetched Successfully",
    wisdomPrayerData: wisdomPrayer,
  });
});





exports.createOrUpdateWisdomDetailsConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const wisdomDetailsConfig = await WisdomDetailsConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          web: {
            web_images: {
              desk_banner_image: web?.web_images?.desk_banner_image,
              mob_banner_image: web?.web_images?.mob_banner_image,
            },
            desk: {
              title: web?.desk?.title,
              description: web?.desk?.description,
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
            },
          },
          app: {
            app_image: {
              app_banner_image: app?.app_image?.app_banner_image,
            },
            title: app?.title,
            description: app?.description,
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Wisdom Details Configuration Updated Successfully",
      data: wisdomDetailsConfig,
    });
  }
);

exports.getWisdomDetailsConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const wisdomDetails = await WisdomDetailsConfig.findOne({});
  if (!wisdomDetails) {
    return next(
      new ErrorHandler("NO Wisdom Details Config is Found or Fetched", 404)
    );
  }

  if (wisdomDetails.web.web_images) {
    if (wisdomDetails.web.web_images.desk_banner_image) {
      wisdomDetails.web.web_images.desk_banner_image = `${url}public${wisdomDetails.web.web_images.desk_banner_image}`;
    }
    if (wisdomDetails.web.web_images.mob_banner_image) {
      wisdomDetails.web.web_images.mob_banner_image = `${url}public${wisdomDetails.web.web_images.mob_banner_image}`;
    }
  }

  if (wisdomDetails.app.app_images.app_banner_image) {
    wisdomDetails.app.app_images.app_banner_image = `${url}public${wisdomDetails.app.app_images.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Config Details Data is Fetched Successfully",
    wisdomDetailsData: wisdomDetails,
  });
});




exports.createOrUpdateWisdomCategoryConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const wisdomCategoryConfig = await WisdomCategoryConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          web: {
            web_images: {
              desk_banner_image: web?.web_images?.desk_banner_image,
              mob_banner_image: web?.web_images?.mob_banner_image,
            },
            desk: {
              title: web?.desk?.title,
              description: web?.desk?.description,
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
            },
          },
          app: {
            app_image: {
              app_banner_image: app?.app_image?.app_banner_image,
            },
            title: app?.title,
            description: app?.description,
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Wisdom Category Configuration Updated Successfully",
      data: wisdomCategoryConfig,
    });
  }
);

exports.getWisdomCategoryConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const wisdomCategory = await WisdomCategoryConfig.findOne({});
  if (!wisdomCategory) {
    return next(
      new ErrorHandler("NO Wisdom Page Config is Found or Fetched", 404)
    );
  }

  if (wisdomCategory.web.web_images) {
    if (wisdomCategory.web.web_images.desk_banner_image) {
      wisdomCategory.web.web_images.desk_banner_image = `${url}public${wisdomCategory.web.web_images.desk_banner_image}`;
    }
    if (wisdomCategory.web.web_images.mob_banner_image) {
      wisdomCategory.web.web_images.mob_banner_image = `${url}public${wisdomCategory.web.web_images.mob_banner_image}`;
    }
  }

  if (wisdomCategory.app.app_images.app_banner_image) {
    wisdomCategory.app.app_images.app_banner_image = `${url}public${wisdomCategory.app.app_images.app_banner_image}`;
  }

  

  res.status(200).json({
    success: true,
    message: "Wisdom Config Category Data is Fetched Successfully",
    wisdomCategoryData: wisdomCategory,
  });
});





exports.createOrUpdateWisdomPodcastPageConfig = catchAsyncErrors(
  async (req, res, next) => {
    let { metaTitle, metaDescription, metaKeyword, web, app } = req.body;

    if (web) {
      web = JSON.parse(web);
    }
    if (app) {
      app = JSON.parse(app);
    }

    const wisdomPodcastPageConfig = await WisdomPodcastPageConfig.findOneAndUpdate(
      {},
      {
        $set: {
          metaTitle,
          metaDescription,
          metaKeyword,
          web: {
            web_images: {
              desk_banner_image: web?.web_images?.desk_banner_image,
              mob_banner_image: web?.web_images?.mob_banner_image,
            },
            desk: {
              title: web?.desk?.title,
              description: web?.desk?.description,
            },
            mob: {
              title: web?.mob?.title,
              description: web?.mob?.description,
            },
          },
          app: {
            app_image: {
              app_banner_image: app?.app_image?.app_banner_image,
            },
            title: app?.title,
            description: app?.description,
          },
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Wisdom Podcast Page Configuration Updated Successfully",
      data: wisdomPodcastPageConfig,
    });
  }
);

exports.getWisdomPodcastPageConfig = catchAsyncErrors(async (req, res, next) => {
  const url = process.env.SERVER_URL;

  const wisdomPodcastPage = await WisdomPodcastPageConfig.findOne({});
  if (!wisdomPodcastPage) {
    return next(
      new ErrorHandler("NO Wisdom Podcast Page Config is Found or Fetched", 404)
    );
  }

  if (wisdomPodcastPage.web.web_images) {
    if (wisdomPodcastPage.web.web_images.desk_banner_image) {
      wisdomPodcastPage.web.web_images.desk_banner_image = `${url}public${wisdomPodcastPage.web.web_images.desk_banner_image}`;
    }
    if (wisdomPodcastPage.web.web_images.mob_banner_image) {
      wisdomPodcastPage.web.web_images.mob_banner_image = `${url}public${wisdomPodcastPage.web.web_images.mob_banner_image}`;
    }
  }

  if (wisdomPodcastPage.app.app_images.app_banner_image) {
    wisdomPodcastPage.app.app_images.app_banner_image = `${url}public${wisdomPodcastPage.app.app_images.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Podcast Config Page Data is Fetched Successfully",
    wisdomPodcastPageData: wisdomPodcastPage,
  });
});