const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    productType: {
      type: String,
      enum: ["eBook", "spiritualBook", "poojaService"],
      required: true,
    },
    price: { type: Number, required: true },
    totalItems: { type: Number, default: 0 },
    poojaId: { type: mongoose.Schema.Types.ObjectId, ref: "PoojaListModel" },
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
    eBookItemList: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
        },
        productType: {
          type: String,
          enum: ["ebook"],
          required: true,
        },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        total: { type: Number, required: true },
      },
    ],
    spiritualBookItemList: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
        },
        productType: {
          type: String,
          enum: ["spiritualBook"],
          required: true,
        },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        total: { type: Number, required: true },
      },
    ],
    poojaItemList: {
      mainItems: [
        {
          productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PoojaMainItemsModel",
          },
          name: { type: String, required: true },
          price: { type: Number, required: true },
          quantity: { type: Number, required: true },
          total: { type: Number, required: true },
        },
      ],
      subItems: [
        {
          productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PoojaSubItemsModel",
          },
          name: { type: String, required: true },
          price: { type: Number, required: true },
          quantity: { type: Number, required: true },
          total: { type: Number, required: true },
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
      // poojaTime: { type: String },
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    orderId: {
      type: String,
      required: true,
    },
    products: [productSchema],
    totalCartItems: Number,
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
    gatewayDetails: {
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

const Order =
  mongoose.models.Order || mongoose.model("Order", orderSchema, "order_lists");

module.exports = { Order };
