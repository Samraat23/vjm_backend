const dotenv = require("dotenv");
dotenv.config({ path: "config/config.env" });
const crypto = require("crypto");
const { Cashfree } = require("cashfree-pg");

Cashfree.XClientId = process.env.CASHFREE_APP_ID;
Cashfree.XClientSecret = process.env.CASHFREE_SECRET_KEY;
Cashfree.Environment = Cashfree.Environment.SANDBOX;

function generateOrderId() {
  const uniqueId = crypto.randomBytes(16).toString("hex");
  const hash = crypto.createHash("sha256");
  hash.update(uniqueId);
  const orderId = hash.digest("hex");
  return orderId.substr(0, 12);
}

const initiatePayment = async ({ order, user }) => {
  console.log("The user value is:", user);
  try {
    let orderOptions = {
      order_amount: order?.order_amount,
      order_currency: "INR",
      order_id: order?.order_id,
      customer_details: {
        customer_id: user?._id ?? "",
        customer_phone:
          user?.phone && user?.phone !== "" ? user.phone : "0000000000",
        customer_name: user?.name ?? "",
        customer_email: user?.email ?? "",
      },
    };

    console.log("The orderOptions value is:", orderOptions);

    // Ensure that the function returns a promise and awaits response
    const response = await Cashfree.PGCreateOrder("2023-08-01", orderOptions);
    return response.data;
  } catch (error) {
    console.log("Intiate Payment Gateway Error:", error);
    throw new Error(
      error.response?.data?.message || "Payment initiation failed"
    );
  }
};

const verifyPayment = async ({ orderId }) => {
  console.log("The orderId value is:", orderId);
  const response = await Cashfree.PGOrderFetchPayments("2023-08-01", orderId);
  console.log("The response value is:", response?.data[0]);
  return response.data[0];
};

module.exports = { initiatePayment, verifyPayment };
