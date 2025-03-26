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
  name: { type: String, required: true }, // Product name
  price: { type: Number, required: true }, // Price per unit
  quantity: { type: Number, required: true }, // Number of units ordered
  total: { type: Number, required: true }, // price * quantity
});

// Define the address schema
const AddressSchema = new mongoose.Schema({
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: { type: String, required: true },
});

// Define the main Order schema
const OrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Reference to User model
      required: true,
    },
    items: [OrderItemSchema], // Array of items
    cartAmount: { type: Number, required: true }, // Total cart amount before discounts
    promoCode: { type: String, default: null }, // Applied promo code (if any)
    discountedPrice: { type: Number, default: 0 }, // Discounted amount after promo
    subtotal: { type: Number, required: true }, // Total before tax/shipping
    tax: { type: Number, default: 0 }, // Tax amount
    shippingFee: { type: Number, default: 0 }, // Shipping cost
    totalPrice: { type: Number, required: true }, // Final total after tax & shipping
    address: AddressSchema, // Embedded address object
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["COD", "Credit Card", "PayPal", "UPI"],
      required: true,
    },
    isPaid: { type: Boolean, default: false },
    paidAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

// Create and export the Order model
const Order =
  mongoose.models.Order || mongoose.model("Order", OrderSchema, "order_lists");
module.exports = { Order };
