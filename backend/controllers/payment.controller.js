const axios = require("axios");
const db = require("../models");

// TEST
// https://dev.khalti.com/api/v2
//
// LIVE
// https://khalti.com/api/v2
const KHALTI_BASE_URL =
  process.env.KHALTI_BASE_URL || "https://dev.khalti.com/api/v2";

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

function khaltiHeaders() {
  const secret = process.env.KHALTI_SECRET_KEY;

  if (!secret) {
    throw new Error("KHALTI_SECRET_KEY is missing in .env");
  }

  return {
    Authorization: `key ${secret}`,
    "Content-Type": "application/json",
  };
}

// Initiate Khalti payment
exports.initiateKhaltiPaymentForBooking = async (req, res, next) => {
  try {
    if (req.role !== "customer") {
      return res.status(403).json({ message: "Only customers can pay" });
    }

    const { bookingId } = req.body;

    if (!bookingId) {
      return res.status(400).json({ message: "bookingId is required" });
    }

    const booking = await db.Booking.findOne({
      where: { id: bookingId, userId: req.userId },
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "accepted") {
      return res
        .status(400)
        .json({ message: "Pay only after booking is accepted" });
    }

    if (booking.paymentMethod !== "online") {
      return res
        .status(400)
        .json({ message: "This booking is not for online payment" });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({ message: "Already paid" });
    }

    const amountPaisa = Math.round(Number(booking.grandTotal) * 100);

    if (!amountPaisa || amountPaisa < 1000) {
      return res
        .status(400)
        .json({ message: "Amount must be at least Rs. 10" });
    }

    const payload = {
      return_url: `${FRONTEND_URL}/khalti/return?bookingId=${booking.id}`,
      website_url: FRONTEND_URL,
      amount: amountPaisa,
      purchase_order_id: `BOOKING-${booking.id}`,
      purchase_order_name: `Vehicle booking #${booking.id}`,
    };

    const khaltiRes = await axios.post(
      `${KHALTI_BASE_URL}/epayment/initiate/`,
      payload,
      { headers: khaltiHeaders() },
    );

    const { pidx, payment_url } = khaltiRes.data || {};

    if (!pidx || !payment_url) {
      return res
        .status(500)
        .json({ message: "Khalti did not return pidx/payment_url" });
    }

    booking.paymentStatus = "initiated";
    booking.paymentRef = pidx;
    booking.paymentAmount = booking.grandTotal;
    await booking.save();

    return res.status(200).json({
      bookingId: booking.id,
      pidx,
      paymentUrl: payment_url,
    });
  } catch (err) {
    console.log("Khalti initiate error:", err.response?.data || err.message);
    return next(err);
  }
};

// Verify Khalti payment
exports.verifyKhaltiPaymentForBooking = async (req, res, next) => {
  try {
    if (req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can verify payment" });
    }

    const { bookingId, pidx: pidxFromClient } = req.body;

    if (!bookingId) {
      return res.status(400).json({ message: "bookingId is required" });
    }

    const booking = await db.Booking.findOne({
      where: { id: bookingId, userId: req.userId },
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const pidx = pidxFromClient || booking.paymentRef;

    if (!pidx) {
      return res
        .status(400)
        .json({ message: "No pidx found. Initiate payment first." });
    }

    if (!booking.paymentRef && pidxFromClient) {
      booking.paymentRef = pidxFromClient;
      await booking.save();
    }

    const lookupRes = await axios.post(
      `${KHALTI_BASE_URL}/epayment/lookup/`,
      { pidx },
      { headers: khaltiHeaders() },
    );

    const data = lookupRes.data || {};
    const status = data.status;

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({
        message: "Paid bookings cannot be cancelled",
      });
    }

    if (status === "Completed") {
      booking.paymentStatus = "paid";
      booking.paidAt = new Date();
      await booking.save();
    } else if (status === "Pending" || status === "Initiated") {
      booking.paymentStatus = "initiated";
      await booking.save();
    } else if (status === "Refunded") {
      booking.paymentStatus = "refunded";
      await booking.save();
    } else {
      booking.paymentStatus = "failed";
      await booking.save();
    }

    return res.status(200).json({
      bookingId: booking.id,
      khaltiStatus: status,
      paymentStatus: booking.paymentStatus,
      khalti: data,
    });
  } catch (err) {
    console.log("Khalti verify error status:", err.response?.status);
    console.log("Khalti verify error data:", err.response?.data);
    console.log("Khalti verify URL:", `${KHALTI_BASE_URL}/epayment/lookup/`);

    return next(err);
  }
};
