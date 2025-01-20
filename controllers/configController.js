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

  if (wisdomPage.desk_banner_image) {
    wisdomPage.desk_banner_image = `${url}public${wisdomPage.desk_banner_image}`;
  }
  if (wisdomPage.mob_banner_image) {
    wisdomPage.mob_banner_image = `${url}public${wisdomPage.mob_banner_image}`;
  }
  if (wisdomPage.app_banner_image) {
    wisdomPage.app_banner_image = `${url}public${wisdomPage.app_banner_image}`;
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

  const wisdomPrayer = await wisdomPrayerConfig.findOne({});
  if (!wisdomPrayer) {
    return next(
      new ErrorHandler("NO Wisdom Prayer Config is Found or Fetched", 404)
    );
  }

  if (wisdomPrayer.desk_banner_image) {
    wisdomPrayer.desk_banner_image = `${url}public${wisdomPrayer.desk_banner_image}`;
  }
  if (wisdomPrayer.mob_banner_image) {
    wisdomPrayer.mob_banner_image = `${url}public${wisdomPrayer.mob_banner_image}`;
  }
  if (wisdomPrayer.app_banner_image) {
    wisdomPrayer.app_banner_image = `${url}public${wisdomPrayer.app_banner_image}`;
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

  const wisdomDetails = await wisdomDetailsConfig.findOne({});
  if (!wisdomDetails) {
    return next(
      new ErrorHandler("NO Wisdom Details Config is Found or Fetched", 404)
    );
  }

  if (wisdomDetails.desk_banner_image) {
    wisdomDetails.desk_banner_image = `${url}public${wisdomDetails.desk_banner_image}`;
  }
  if (wisdomDetails.mob_banner_image) {
    wisdomDetails.mob_banner_image = `${url}public${wisdomDetails.mob_banner_image}`;
  }
  if (wisdomDetails.app_banner_image) {
    wisdomDetails.app_banner_image = `${url}public${wisdomDetails.app_banner_image}`;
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

  const wisdomCategory = await wisdomCategoryConfig.findOne({});
  if (!wisdomCategory) {
    return next(
      new ErrorHandler("NO Wisdom Page Config is Found or Fetched", 404)
    );
  }

  if (wisdomCategory.desk_banner_image) {
    wisdomCategory.desk_banner_image = `${url}public${wisdomCategory.desk_banner_image}`;
  }
  if (wisdomCategory.mob_banner_image) {
    wisdomCategory.mob_banner_image = `${url}public${wisdomCategory.mob_banner_image}`;
  }
  if (wisdomCategory.app_banner_image) {
    wisdomCategory.app_banner_image = `${url}public${wisdomCategory.app_banner_image}`;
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

  if (wisdomPodcastPage.desk_banner_image) {
    wisdomPodcastPage.desk_banner_image = `${url}public${wisdomPodcastPage.desk_banner_image}`;
  }
  if (wisdomPodcastPage.mob_banner_image) {
    wisdomPodcastPage.mob_banner_image = `${url}public${wisdomPodcastPage.mob_banner_image}`;
  }
  if (wisdomPodcastPage.app_banner_image) {
    wisdomPodcastPage.app_banner_image = `${url}public${wisdomPodcastPage.app_banner_image}`;
  }

  res.status(200).json({
    success: true,
    message: "Wisdom Podcast Config Page Data is Fetched Successfully",
    wisdomPodcastPageData: wisdomPodcastPage,
  });
});