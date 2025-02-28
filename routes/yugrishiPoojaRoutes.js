const express = require("express");
const { createPoojaCategory, getPoojaCategoryList, updatePoojaCategory, getSinglePoojaCategory } = require("../controllers/yugrishi_pooja_center/category");
const { createSliderActivity, getAllSliderActivityList, getSingleSliderActivity, updateSliderActivity } = require("../controllers/yugrishi_pooja_center/slider");
const { createSliderIcon, getAllSliderIconList, getSingleSliderIcon, updateSliderIcon } = require("../controllers/yugrishi_pooja_center/slider");
const upload = require("../middlewares/multerConfig");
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





module.exports = router;