const mongoose = require("mongoose");

// Define schema for each item in the cart
const OrderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true, // Reference to product ID from any collection
  },
  productType: {
    type: String,
    enum: ["book_lists", "pooja_lists"], // Different product types
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
    default: "pending",
  },
  name: { type: String, required: true }, // Product name
  price: { type: Number, required: true }, // Price per unit
  quantity: { type: Number, required: true }, // Number of units ordered
  total: { type: Number, required: true }, // price * quantity
});

// Define the address schema
const AddressSchema = new mongoose.Schema({
  street: { type: String, required: false },
  city: { type: String, required: false },
  state: { type: String, required: false },
  postalCode: { type: String, required: false },
  country: { type: String, required: false },
});

// Define the payment details schema
const PaymentDetailsSchema = new mongoose.Schema({
  method: {
    type: String,
    enum: ["COD", "Credit Card", "PayPal", "UPI"],
    required: false,
  },
  isPaid: { type: Boolean, default: false },
  paidAt: { type: Date },
  transactionId: { type: String, default: null }, // Transaction ID from payment gateway
  status: {
    type: String,
    enum: ["pending", "success", "failed"],
    default: "pending",
  },
});

// Define the amount schema
const AmountSchema = new mongoose.Schema({
  cartAmount: { type: Number, required: true }, // Total cart amount before discounts
  promoCode: { type: String, default: null }, // Applied promo code (if any)
  discountedPrice: { type: Number, default: 0 }, // Discounted amount after promo
  subtotal: { type: Number, required: true }, // Total before tax/shipping
  tax: { type: Number, default: 0 }, // Tax amount
  shippingFee: { type: Number, default: 0 }, // Shipping cost
  totalPrice: { type: Number, required: true }, // Final total after tax & shipping
});

// Define the main Order schema
const OrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Reference to User model
      required: true,
    },
    orderId: {
      type: String,
      required: true,
    },
    items: [OrderItemSchema], // Array of ordered items
    address: AddressSchema, // Embedded address object
    paymentDetails: PaymentDetailsSchema, // Embedded payment details object
    amount: AmountSchema, // Embedded amount object
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    // Additional details stored inside an object
    details: {
      type: mongoose.Schema.Types.Mixed, // Flexible structure based on productType
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Create and export the Order model
const Order =
  mongoose.models.Order || mongoose.model("Order", OrderSchema, "order_lists");

module.exports = { Order };
