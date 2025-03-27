const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    productType: {
      type: String,
      enum: ["eBook", "spiritualBook", "poojaService"],
      required: true,
    },
    amount: { type: Number, required: true },
    totalItems: { type: Number, default: 0 },
    poojaId: { type: mongoose.Schema.Types.ObjectId, ref: "PoojaListModel" },
    name: { type: String, required: false },
    price: { type: Number, required: true },
    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "success",
        "failed",
        "scheduled",
        "in_progress",
        "completed",
      ],
      default: "pending",
    },
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
        },
        productType: {
          type: String,
          enum: ["book", "mainItem", "subItem"],
          required: true,
        },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        total: { type: Number, required: true },
      },
    ],
    mainItems: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "pooja_items" },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
      },
    ],
    subItems: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "pooja_items" },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
      },
    ],
    customerDetails: {
      name: { type: String },
      email: { type: String },
      contactNumber: { type: String },
      alternateContactNumber: { type: String },
      specialInstructions: { type: String },
    },
    poojaDate: { type: Date },
    poojaTime: { type: String },
  },
  { _id: false }
);

// Define middleware to set `productModel` dynamically before saving
productSchema.pre("save", function (next) {
  this.items.productId = ["eBook", "spiritualBook"].includes(this.productModel)
    ? "BookList"
    : "PoojaListModel";
  next();
});

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    products: [productSchema],
    addressDetails: {
      firstName: String,
      lastName: String,
      street: String,
      landMark: String,
      city: String,
      state: String,
      country: String,
      postalCode: Number,
      default: {},
    },
    paymentDetails: {
      isPaid: { type: Boolean, default: false },
      paidAt: { type: Date },
      transactionId: { type: String, default: null }, // Transaction ID from payment gateway
      status: {
        type: String,
        enum: ["pending", "success", "failed"],
        default: "pending",
      },
      default: {},
    },
    amountDetails: {
      cartAmount: { type: Number, required: true },
      promoCode: { type: String, default: null },
      discountedPrice: { type: Number, default: 0 },
      subtotal: { type: Number, required: true },
      tax: { type: Number, default: 0 },
      shippingFee: { type: Number, default: 0 },
      totalPrice: { type: Number, required: true },
    },
    gatewayDetials: {
      intitatePaymentRespone: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },
      verifyPaymentResponse: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

const CartOrder =
  mongoose.models.CartOrder ||
  mongoose.model("CartOrder", cartSchema, "cart_order_lists");

module.exports = { CartOrder };
