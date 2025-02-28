const express = require("express");
const { createPoojaCategory, getPoojaCategoryList, updatePoojaCategory, getSinglePoojaCategory } = require("../controllers/yugrishi_pooja_center/category");
const { createPoojaMainItems, getPoojaMainItemsList, updatePoojaMainItem, getSinglePoojaMainItem, createPoojaSubItems, getPoojaSubItemsList, getSinglePoojaSubItem, updatePoojaSubItem } = require("../controllers/yugrishi_pooja_center/items");
const { createYugrishiPoojaFaq, getAllYugrishiPoojaFaq, updateYugrishiPoojaFaq, getSingleYugrishiPoojaFaq, getYugrishiPoojaFAQForUser } = require("../controllers/yugrishi_pooja_center/faq");
const upload = require("../middlewares/multerConfig");
const { createHeroSlider, getAllHeroSlider, updateHeroSlider, getSingleHeroSlider, getAllHeroSliderListForUser } = require("../controllers/yugrishi_pooja_center/slider");
const { createSliderActivity, getAllSliderActivityList, getSingleSliderActivity, updateSliderActivity } = require("../controllers/yugrishi_pooja_center/slider");
const { createSliderIcon, getAllSliderIconList, getSingleSliderIcon, updateSliderIcon } = require("../controllers/yugrishi_pooja_center/slider");
const router = express.Router();


// Yugrishi Pooja Category Routes
router.route("/category/create").post(createPoojaCategory);
router.route("/category/all").get(getPoojaCategoryList);
router.route("/category/update/:categoryId").put(updatePoojaCategory);
router.route("/category/get/:categoryId").get(getSinglePoojaCategory);

// Yugrishi Pooja Slider Activity
router.route("/sliderActivity/create").post(upload.fields([
    { name: "activity_img", maxCount: 5 },
]), createSliderActivity);
router.route("/sliderActivity/all").get(getAllSliderActivityList);
router.route("/sliderActivity/update/:ActivityId").put(updateSliderActivity);
router.route("/sliderActivity/get/:ActivityId").get(getSingleSliderActivity);


// Yugrishi Pooja Slider Icon
router.route("/sliderIcon/create").post(upload.fields([
    { name: "activity_img", maxCount: 5 },
]), createSliderIcon);
router.route("/sliderIcon/all").get(getAllSliderIconList);
router.route("/sliderIcon/update/:IconId").put(updateSliderIcon);
router.route("/sliderIcon/get/:IconId").get(getSingleSliderIcon);

// Yugrishi Pooja Slider Activity
router.route("/sliderActivity/create").post(upload.fields([
    { name: "activity_img", maxCount: 5 },
]), createSliderActivity);
router.route("/sliderActivity/all").get(getAllSliderActivityList);
router.route("/sliderActivity/update/:ActivityId").put(updateSliderActivity);
router.route("/sliderActivity/get/:ActivityId").get(getSingleSliderActivity);


// Yugrishi Pooja Slider Icon
router.route("/sliderIcon/create").post(upload.fields([
    { name: "activity_img", maxCount: 5 },
]), createSliderIcon);
router.route("/sliderIcon/all").get(getAllSliderIconList);
router.route("/sliderIcon/update/:IconId").put(updateSliderIcon);
router.route("/sliderIcon/get/:IconId").get(getSingleSliderIcon);



//  Hero Slider 
router.route("/hero/create").post(upload.fields([
    { name: "icon_img", maxCount: 5 }
]), createHeroSlider);
router.route("/hero/all").get(getAllHeroSlider);
router.route("/hero/update/:id").put(upload.fields([
    { name: "icon_img", maxCount: 5 }
]), updateHeroSlider);
router.route("/hero/get/:id").get(getSingleHeroSlider)
router.route("/hero/foruser/get").get(getAllHeroSliderListForUser)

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


module.exports = router;