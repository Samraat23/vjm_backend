const express = require("express");
const { createPoojaCategory, getPoojaCategoryList, updatePoojaCategory, getSinglePoojaCategory } = require("../controllers/yugrishi_pooja_center/category");
const { createPoojaMainItems, getPoojaMainItemsList, updatePoojaMainItem, getSinglePoojaMainItem, createPoojaSubItems, getPoojaSubItemsList, getSinglePoojaSubItem, updatePoojaSubItem } = require("../controllers/yugrishi_pooja_center/items");
const { createYugrishiPoojaFaq, getAllYugrishiPoojaFaq, updateYugrishiPoojaFaq, getSingleYugrishiPoojaFaq, getYugrishiPoojaFAQForUser } = require("../controllers/yugrishi_pooja_center/faq");
const upload = require("../middlewares/multerConfig");
const { createPoojaList, getYugrishiPoojaList, updatePoojaList, getSingleYugrishiPoojaList } = require("../controllers/yugrishi_pooja_center/list");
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

// Yugrishi Pooja Main Items Routes
router.route("/mainitem/create").post(createPoojaMainItems);
router.route("/mainitem/all").get(getPoojaMainItemsList);
router.route("/mainitem/update/:mainItemId").put(updatePoojaMainItem);
router.route("/mainitem/get/:mainItemId").get(getSinglePoojaMainItem);

// Yugrishi Pooja Sub Items Routes
router.route("/subitem/create").post(createPoojaSubItems);
router.route("/subitem/all").get(getPoojaSubItemsList);
router.route("/subitem/update/:subItemId").put(updatePoojaSubItem);
router.route("/subitem/get/:subItemId").get(getSinglePoojaSubItem);

// Yugrishi Pooja List 
router.route("/list/create").post(upload.fields([{ name: "desk_banner_image", maxCount: 5 }, { name: "mob_banner_image", maxCount: 5 }, { name: "thumbnail_image", maxCount: 5 }]), createPoojaList);
router.route("/list/all").get(getYugrishiPoojaList);
router.route("/list/update/:poojaId").put(upload.fields([{ name: "desk_banner_image", maxCount: 5 }, { name: "mob_banner_image", maxCount: 5 }, { name: "thumbnail_image", maxCount: 5 }]), updatePoojaList);
router.route("/list/get/:poojaId").get(getSingleYugrishiPoojaList);


module.exports = router;