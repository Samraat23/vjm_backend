const express = require("express");
const router = express.Router();
const {
  createOrder,
  updateOrderStatus,
} = require("../../controllers/order/order");
const { isAuthenticatedUser } = require("../../middlewares/auth");
const {
  initiatePayment,
  verifyPayment,
} = require("../../utils/paymentGateway/gateway");

router.route("/create").post(isAuthenticatedUser(true), createOrder);
router
  .route("/update-status/:orderId")
  .post(isAuthenticatedUser(true), updateOrderStatus);

// Routes for Testing the Payment Gateway CashFree
router.route("/payment").get(initiatePayment);
router.route("/verify").get(verifyPayment);

module.exports = router;
