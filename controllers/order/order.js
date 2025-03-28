const catchAsyncErrors = require("../../middlewares/catchAsyncErrors.js");
const { Order } = require("../../models/order/order.js");
const BookList = require("../../models/publication/books/bookList.js");
const User = require("../../models/user/user.js");
const { PoojaListModel } = require("../../models/yugrishiPoojaCenter/list.js");
const {
  initiatePayment,
  verifyPayment,
} = require("../../utils/paymentGateway/gateway.js");

// Create Order Controller
const createOrder = catchAsyncErrors(async (req, res, next) => {
  try {
    let { user } = req;
    const { order } = req.body;

    console.log("The user and order value is:", user, order);

    if (!order) {
      return res.status(400).json({ message: "Invalid request data" });
    }
    const {
      products = [],
      totalCartItems,
      amountDetails = {},
      addressDetails = {},
      paymentDetails = {},
      gatewayDetials = {},
      details = {},
    } = order;

    let guestUser = null;
    let userId = user?._id;

    // 🔹 Check if order contains "poojaService"
    const poojaProduct = products.find(
      (product) => product?.productType === "poojaService"
    );

    if (!user && poojaProduct) {
      const { customerDetails } = poojaProduct.poojaItemList;
      if (!customerDetails?.email || !customerDetails?.contactNumber) {
        return res.status(400).json({
          message:
            "Email and contact number are required for Pooja Service orders.",
        });
      }

      // 🔹 Find existing user by email & phone
      guestUser = await User.findOne({
        email: customerDetails.email,
        phone: customerDetails.contactNumber,
      });

      if (guestUser) {
        userId = guestUser._id;
      } else {
        // 🔹 Create new guest user
        guestUser = new User({
          name: customerDetails.name || "Guest User",
          email: customerDetails.email,
          phone: customerDetails.contactNumber,
          password: "defaultpassword",
        });
        await guestUser.save();
        userId = guestUser._id;
      }
    }

    console.log("User placing order:", guestUser?.name || user?.name);

    let cartAmount = 0;

    console.log("Received Products:", products);

    // 🔹 Calculate cart total amount
    for (const product of products) {
      if (product.productType === "eBook") {
        product.eBookItemList?.forEach((item) => {
          item.total = item.price * item.quantity;
          cartAmount += item.total;
        });
      } else if (product.productType === "spiritualBook") {
        product.spiritualBookItemList?.forEach((item) => {
          item.total = item.price * item.quantity;
          cartAmount += item.total;
        });
      } else if (
        product.productType === "poojaService" &&
        product.poojaItemList
      ) {
        product.poojaItemList.mainItems?.forEach((mainItem) => {
          mainItem.total = mainItem.price * mainItem.quantity;
          cartAmount += mainItem.total;
        });
        product.poojaItemList.subItems?.forEach((subItem) => {
          subItem.total = subItem.price * subItem.quantity;
          cartAmount += subItem.total;
        });
      }
    }

    console.log("Calculated Cart Amount:", cartAmount);

    // 🔹 Fetch last order to generate order ID
    const lastOrder = await Order.findOne().sort({ createdAt: -1 });
    let orderId = "1015";

    if (lastOrder && lastOrder.orderId) {
      const lastOrderIdNum = parseInt(lastOrder.orderId) || 1000;
      orderId = `${lastOrderIdNum + 1}`;
    }

    // 🔹 Calculate final price
    const {
      subtotal = 0,
      tax = 0,
      shippingFee = 0,
      promoCode = null,
    } = amountDetails;
    const discountedPrice = promoCode ? applyDiscount(promoCode, subtotal) : 0;
    const totalPrice = subtotal - discountedPrice + tax + shippingFee;

    // 🔹 Create the order object
    const newOrder = new Order({
      userId,
      orderId,
      products,
      totalCartItems,
      addressDetails,
      paymentDetails,
      amountDetails: {
        ...amountDetails,
        discountedPrice,
        totalPrice,
      },
      status: "pending",
      gatewayDetails: {
        intitatePaymentRespone: gatewayDetials?.intitatePaymentRespone || {},
        verifyPaymentResponse: gatewayDetials?.verifyPaymentResponse || {},
      },
      details: details || {},
    });

    // 🔹 Initiate payment only if the cart amount is greater than 0
    if (cartAmount > 0) {
      try {
        const orderData = {
          order_amount: cartAmount,
          order_currency: "INR",
          order_id: orderId,
        };
        const paymentResponse = await initiatePayment({
          order: orderData,
          user: {
            _id: user?._id || guestUser?._id,
            phone: user?.phone || guestUser?.phone,
            name: user?.name || guestUser?.name,
            email: user?.email || guestUser?.email,
          },
        });

        console.log("The payment Response value is:", paymentResponse);

        // Save payment initiation response in `gatewayDetails`
        newOrder.gatewayDetails.intitatePaymentRespone = paymentResponse;

        await newOrder.save();
        return res.status(201).json({
          success: true,
          message: "Order created successfully",
          order: newOrder,
          payment: paymentResponse,
        });
      } catch (error) {
        console.error("Payment initiation failed:", error);
        return res
          .status(500)
          .json({ message: "Payment initiation failed", error: error.message });
      }
    }

    // 🔹 Save order if no payment is required
    await newOrder.save();
    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: newOrder,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});

// Update Order Status Controller
const updateOrderStatus = catchAsyncErrors(async (req, res, next) => {
  const { orderId } = req.params;

  console.log("The params orderId value is:", orderId);
  if (!orderId) {
    return res.status(400).json({ message: "Order ID is required" });
  }

  // Find the order in the database
  const order = await Order.findOne({ orderId });
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  // If the order is paid already, return early
  // if (order.isPaid) {
  //   return res.status(200).json({ message: "Order is already paid", order });
  // }

  // Verify the payment status with Cashfree
  let verifyPaymentResponse = null;
  try {
    verifyPaymentResponse = await verifyPayment({ orderId });

    console.log(
      "The paymentDetails value is:",
      verifyPaymentResponse?.payment_status
    );

    if (verifyPaymentResponse?.payment_status !== "SUCCESS") {
      return res
        .status(400)
        .json({ success: false, message: "Payment not completed yet" });
    }

    console.log("The order value is:", order);

    // ✅ Ensure `paymentDetails` is initialized
    if (!order.paymentDetails) {
      order.paymentDetails = {};
    }

    if (!order.gatewayDetails) {
      order.gatewayDetails = {};
    }

    order.gatewayDetails.verifyPaymentResponse = verifyPaymentResponse;

    // ✅ Now safely update `paymentDetails`
    order.paymentDetails.isPaid = true;
    order.paymentDetails.status = "success"; // Mark as delivered upon successful payment
    order.paymentDetails.transactionId = verifyPaymentResponse?.bank_reference;
    order.paymentDetails.paidAt = new Date();

    await order.save();

    return res.status(200).json({
      message: "Order Status Updated",
      order,
      gatewayResponse: verifyPaymentResponse,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Dummy function for promo code discount
const applyDiscount = (promoCode, subtotal) => {
  if (promoCode === "SAVE10") {
    return subtotal * 0.1; // 10% discount
  }
  return 0;
};

module.exports = {
  createOrder,
  updateOrderStatus,
};
