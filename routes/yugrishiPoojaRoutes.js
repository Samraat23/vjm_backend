const express = require("express");
const { createPoojaCategory, getPoojaCategoryList, updatePoojaCategory, getSinglePoojaCategory } = require("../controllers/yugrishi_pooja_center/category");
const { createYugrishiPoojaFaq, getAllYugrishiPoojaFaq, updateYugrishiPoojaFaq, getSingleYugrishiPoojaFaq, getYugrishiPoojaFAQForUser } = require("../controllers/yugrishi_pooja_center/faq");
const upload = require("../middlewares/multerConfig");
const router = express.Router();


// Yugrishi Pooja Category Routes
router.route("/category/create").post(createPoojaCategory);
router.route("/category/all").get(getPoojaCategoryList);
router.route("/category/update/:categoryId").put(updatePoojaCategory);
router.route("/category/get/:categoryId").get(getSinglePoojaCategory);



// Book List FAQ
router.route("/faq/create").post(upload.fields([]), createYugrishiPoojaFaq);
router.route("/faq/all").get(getAllYugrishiPoojaFaq);
router.route("/faq/update/:id").put(upload.fields([]), updateYugrishiPoojaFaq);
router.route("/faq/get/:id").get(getSingleYugrishiPoojaFaq)
router.route("/faq/foruser/get").get(getYugrishiPoojaFAQForUser)





module.exports = router;