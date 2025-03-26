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

const initiatePayment = async (req, res) => {
  try {
    let orderOptions = {
      order_amount: 1.0,
      order_currency: "INR",
      order_id: await generateOrderId(),
      customer_details: {
        customer_id: "webcodder01",
        customer_phone: "9999999999",
        customer_name: "Web Codder",
        customer_email: "webcodder@example.com",
      },
    };

    Cashfree.PGCreateOrder("2023-08-01", orderOptions)
      .then((response) => {
        console.log(response.data);
        return res.status(200).json(response.data);
      })
      .catch((error) => {
        console.error(error.response.data.message);
      });
  } catch (error) {
    console.log("Intiate Payment Gateway Error:", error);
  }
};

const verifyPayment = async (req, res) => {
  const orderId = req.query.orderId;

  Cashfree.PGOrderFetchPayments("2023-08-01", orderId)
    .then((response) => {
      console.log("The response value is:", response?.data);
      return res.status(200).json(response.data);
    })
    .catch((error) => {
      console.error(error.response.data.message);
    });
};

module.exports = { initiatePayment, verifyPayment };
