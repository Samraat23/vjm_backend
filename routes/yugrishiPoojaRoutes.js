const express = require("express");
const { createPoojaCategory, getPoojaCategoryList, updatePoojaCategory, getSinglePoojaCategory } = require("../controllers/yugrishi_pooja_center/category");
const { createPoojaMainItems, getPoojaMainItemsList, updatePoojaMainItem, getSinglePoojaMainItem, createPoojaSubItems, getPoojaSubItemsList, getSinglePoojaSubItem, updatePoojaSubItem } = require("../controllers/yugrishi_pooja_center/items");
const router = express.Router();


// Yugrishi Pooja Category Routes
router.route("/category/create").post(createPoojaCategory);
router.route("/category/all").get(getPoojaCategoryList);
router.route("/category/update/:categoryId").put(updatePoojaCategory);
router.route("/category/get/:categoryId").get(getSinglePoojaCategory);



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