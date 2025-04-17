const express = require("express");
const uploadAWS = require("../../middlewares/s3Config");
const {
  createPoojaList,
  getYugrishiPoojaList,
  updatePoojaList,
  getSingleYugrishiPoojaList,
  getPoojaListForUser,
  getSinglePoojaDetailsForUser,
  createPoojaSpecificFAQ,
  getPoojaSpecificFAQList,
  updatePoojaSpecificFaq,
  getSinglePoojaSpecificFaq,
} = require("../../controllers/yugrishiPoojaCenter/list");
const router = express.Router();

const uploadFields = uploadAWS.fields([
  { name: "desk_banner_image", maxCount: 1 },
  { name: "mob_banner_image", maxCount: 1 },
  { name: "thumbnail_image", maxCount: 1 },
  { name: "seoImage", maxCount: 1 }
]);


// Yugrishi Pooja List
router.route("/create").post(uploadFields, createPoojaList);
router.route("/all").get(getYugrishiPoojaList);
router.route("/update/:poojaId").put(uploadFields, updatePoojaList);
router.route("/get/:poojaId").get(getSingleYugrishiPoojaList);

//Yurgishi Pooja List Specific FAQ Routes
router.route("/faq/create/:poojaId").post(createPoojaSpecificFAQ);
router.route("/faq/all/:poojaId").get(getPoojaSpecificFAQList);
router.route("/faq/update/:faqId").put(updatePoojaSpecificFaq);
router.route("/get/:faqId/:poojaId").get(getSinglePoojaSpecificFaq);

// Yugrishi Pooja Routes for User
router.route("/user").get(getPoojaListForUser);
router.route("/user/get/:poojaSlug").get(getSinglePoojaDetailsForUser);

module.exports = router;
