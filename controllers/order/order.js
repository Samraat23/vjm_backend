const catchAsyncErrors = require("../../middlewares/catchAsyncErrors.js");
const { CartOrder } = require("../../models/order/cartOrder.js");
const { Order } = require("../../models/order/order.js");
const BookList = require("../../models/publication/books/bookList.js");
const { PoojaListModel } = require("../../models/yugrishiPoojaCenter/list.js");
const {
  initiatePayment,
  verifyPayment,
} = require("../../utils/paymentGateway/gateway.js");

// Create Order Controller
const createOrder = catchAsyncErrors(async (req, res, next) => {
  const { order } = req.body;
  const { items, promoCode, tax, shippingFee, paymentMethod, address } = order;

  const user = req.user;
  console.log("The user name is:", user?.name);
  const userId = user._id;
  // Validate product prices for extra security
  let cartAmount = 0;
  for (const item of items) {
    console.log("The item value is:", item);
    item.total = item.price * item.quantity;
    cartAmount += item.total;
  }

  console.log("The cartAmount Value is:", cartAmount);
  // Fetch last order to generate order ID
  const lastOrder = await Order.findOne().sort({ createdAt: -1 });
  let orderId = "VJM-TEST-1006"; // Default for first order

  if (lastOrder) {
    const lastOrderIdNum = parseInt(lastOrder?.orderId?.split("-").pop()); // Extract numeric part
    orderId = `VJM-TEST-${lastOrderIdNum + 1}`;
  }

  const subtotal = cartAmount;
  const discountedPrice = promoCode ? applyDiscount(promoCode, subtotal) : 0;
  const totalPrice = subtotal - discountedPrice + tax + shippingFee;

  // Create the order
  const newOrder = new Order({
    userId,
    orderId,
    items,
    cartAmount,
    promoCode,
    discountedPrice,
    subtotal,
    tax,
    shippingFee,
    totalPrice,
    address,
    paymentMethod,
    status: "pending",
    isPaid: false,
  });

  if (cartAmount > 0) {
    try {
      const order = {
        order_amount: cartAmount,
        order_currency: "INR",
        order_id: orderId,
      };
      const paymentResponse = await initiatePayment({ order, user });
      await newOrder.save();
      return res.status(201).json({
        success: true,
        message: "Order created successfully",
        order: newOrder,
        payment: paymentResponse,
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  await newOrder.save();
  return res
    .status(201)
    .json({ message: "Order created successfully", order: newOrder });
});

// const createOrder = catchAsyncErrors(async (req, res, next) => {
//   const { order } = req.body;
//   const { products, addressDetails, paymentDetails, amountDetails } = order;

//   const user = req.user;
//   console.log("The user name is:", user?.name);
//   const userId = user._id;

//   let cartAmount = 0;
//   let formattedProducts = [];

//   for (const item of products) {
//     item.total = item.price * item.quantity;
//     cartAmount += item.total;

//     if (item.productType === "poojaService") {
//       formattedProducts.push({
//         productType: item.productType,
//         poojaId: item.poojaId,
//         name: item.name,
//         price: item.price,
//         quantity: item.quantity,
//         mainItems: item.mainItems || [],
//         subItems: item.subItems || [],
//         customerDetails: item.customerDetails || {},
//         poojaDate: item.poojaDate,
//         poojaTime: item.poojaTime,
//       });
//     } else if (["eBook", "spiritualBook"].includes(item.productType)) {
//       formattedProducts.push({
//         productType: item.productType,
//         productId: item.productId,
//         name: item.name,
//         price: item.price,
//         quantity: item.quantity,
//         total: item.total,
//       });
//     }
//   }

//   console.log("Formatted Products:", formattedProducts);
//   console.log("The cartAmount Value is:", cartAmount);

//   const lastOrder = await CartOrder.findOne().sort({ createdAt: -1 });
//   let orderId = "VJM-TEST-1006";

//   if (lastOrder) {
//     const lastOrderIdNum = parseInt(lastOrder?.orderId?.split("-").pop());
//     orderId = `VJM-TEST-${lastOrderIdNum + 1}`;
//   }

//   const { promoCode, subtotal, tax, shippingFee } = amountDetails;
//   const discountedPrice = promoCode ? applyDiscount(promoCode, subtotal) : 0;
//   const totalPrice = subtotal - discountedPrice + tax + shippingFee;

//   const newOrder = new Order({
//     userId,
//     orderId,
//     products: formattedProducts,
//     cartAmount,
//     promoCode,
//     discountedPrice,
//     subtotal,
//     tax,
//     shippingFee,
//     totalPrice,
//     addressDetails,
//     paymentDetails,
//     status: "pending",
//     isPaid: false,
//   });

//   if (cartAmount > 0) {
//     try {
//       const paymentOrder = {
//         order_amount: cartAmount,
//         order_currency: "INR",
//         order_id: orderId,
//       };
//       const paymentResponse = await initiatePayment({
//         order: paymentOrder,
//         user,
//       });
//       await newOrder.save();
//       return res.status(201).json({
//         success: true,
//         message: "Order created successfully",
//         order: newOrder,
//         payment: paymentResponse,
//       });
//     } catch (error) {
//       return res.status(500).json({ message: error.message });
//     }
//   }

//   await newOrder.save();
//   return res.status(201).json({
//     success: true,
//     message: "Order created successfully",
//     order: newOrder,
//   });
// });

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
  let paymentDetails = null;
  try {
    paymentDetails = await verifyPayment({ orderId });
    console.log("The paymentDetails value is:", paymentDetails?.payment_status);

    if (paymentDetails?.payment_status !== "SUCCESS") {
      return res
        .status(400)
        .json({ success: false, message: "Payment not completed yet" });
    }

    // ✅ Ensure `paymentDetails` is initialized
    if (!order.paymentDetails) {
      order.paymentDetails = {};
    }

    // ✅ Now safely update `paymentDetails`
    order.paymentDetails.isPaid = true;
    order.paymentDetails.status = "success"; // Mark as delivered upon successful payment
    order.paymentDetails.paidAt = new Date();

    await order.save();

    return res
      .status(200)
      .json({ message: "Order Status Updated", order, paymentDetails });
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
