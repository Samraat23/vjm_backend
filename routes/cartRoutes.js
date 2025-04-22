const express = require("express");
const {
  getTranslatedCartItemsBasedOnSelectedLang,
} = require("@controllers/cart/cart");
const router = express.Router();

router.route("/translateitems").post(getTranslatedCartItemsBasedOnSelectedLang);

module.exports = router;
