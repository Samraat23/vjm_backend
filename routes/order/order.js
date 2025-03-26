const express = require("express");
const router = express.Router();
const { createOrder, updateOrderStatus } = require("../../controllers/order/order");
const { isAuthenticatedUser } = require("../../middlewares/auth");

router.route("/create").post(isAuthenticatedUser(), createOrder);
router.route("/update-status/:orderId").post(isAuthenticatedUser(), updateOrderStatus);

module.exports = router;
