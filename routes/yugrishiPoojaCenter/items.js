const express = require("express");
const {
  createPoojaMainItems,
  getPoojaMainItemsList,
  updatePoojaMainItem,
  getSinglePoojaMainItem,
  createPoojaSubItems,
  getPoojaSubItemsList,
  updatePoojaSubItem,
  getSinglePoojaSubItem,
  getSubItemsBasedOnMainItems,
} = require("@controllers/yugrishiPoojaCenter/items");
const router = express.Router();

// Yugrishi Pooja Main Items Routes
router.route("/main/create").post(createPoojaMainItems);
router.route("/main/all").get(getPoojaMainItemsList);
router.route("/main/update/:mainItemId").put(updatePoojaMainItem);
router.route("/main/get/:mainItemId").get(getSinglePoojaMainItem);

// Yugrishi Pooja Sub Items Routes
router.route("/sub/create").post(createPoojaSubItems);
router.route("/sub/all").get(getPoojaSubItemsList);
router.route("/sub/update/:subItemId").put(updatePoojaSubItem);
router.route("/sub/get/:subItemId").get(getSinglePoojaSubItem);
// Yugrishi Pooja Sub Items Routes For List of Sub Items Having MainItems
router.route("/sub/main-items").post(getSubItemsBasedOnMainItems);

module.exports = router;
