const catchAsyncErrors = require("../../middlewares/catchAsyncErrors.js");
const { Order } = require("../../models/order/order.js");
const BookList = require("../../models/publication/books/bookList.js");
const { PoojaListModel } = require("../../models/yugrishiPoojaCenter/list.js");

// Create Order Controller
const createOrder = catchAsyncErrors(async (req, res, next) => {
  const { items, promoCode, tax, shippingFee, paymentMethod, address } =
    req.body;

  const user = req.user;
  const userId = user._id;
  // Validate product prices for extra security
  let cartAmount = 0;
  for (const item of items) {
    let product;
    if (item.productType === "book_lists") {
      product = await BookList.findById(item.productId);
    } else if (item.productType === "pooja_lists") {
      product = await PoojaListModel.findById(item.productId);
    } else {
      return res.status(400).json({ message: "Invalid product type" });
    }

    if (!product) {
      return res
        .status(404)
        .json({ message: `Product not Found: ${item.name}` });
    }

    if (item.price !== product.price) {
      return res
        .status(400)
        .json({ message: `Price mismatch for Product: ${item.name}` });
    }

    item.total = item.price * item.quantity;
    cartAmount += item.total;
  }

  // Fetch last order to generate order ID
  const lastOrder = await Order.findOne().sort({ createdAt: -1 });
  let orderId = "VJM-TEST-1000"; // Default for first order

  if (lastOrder) {
    const lastOrderIdNum = parseInt(lastOrder.orderId.split("-").pop()); // Extract numeric part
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

  await newOrder.save();
  return res
    .status(201)
    .json({ message: "Order created successfully", order: newOrder });
});

// Update Order Status Controller
const updateOrderStatus = catchAsyncErrors(async (req, res, next) => {
  const { orderId, status } = req.body;

  // Validate request
  if (!orderId || !status) {
    return res
      .status(400)
      .json({ success: false, message: "Order ID and status are required" });
  }

  // Check if the provided status is valid
  const validStatuses = [
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];
  if (!validStatuses.includes(status)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid order status" });
  }

  // Find and update the order
  const order = await Order.findById(orderId);
  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }

  order.status = status;

  // If order is delivered, mark it as paid
  if (status === "delivered") {
    order.isPaid = true;
    order.paidAt = new Date();
  }

  await order.save();

  return res
    .status(200)
    .json({ success: true, message: "Order status updated", order });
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
