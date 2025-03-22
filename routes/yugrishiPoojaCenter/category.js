const express = require("express");
const {
  createPoojaCategory,
  getPoojaCategoryList,
  updatePoojaCategory,
  getSinglePoojaCategory,
  getPoojaCategoryForUser,
} = require("../../controllers/yugrishiPoojaCenter/category");
const router = express.Router();

// Yugrishi Pooja Category Routes
router.route("/create").post(createPoojaCategory);
router.route("/all").get(getPoojaCategoryList);
router.route("/update/:categoryId").put(updatePoojaCategory);
router.route("/get/:categoryId").get(getSinglePoojaCategory);

router.route("/user/all").get(getPoojaCategoryForUser);

module.exports = router;
