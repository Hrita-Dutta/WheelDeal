import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

const API_BASE = "http://localhost:8080/api";

export default function KhaltiReturn() {
  const nav = useNavigate();
  const [params] = useSearchParams();

  const bookingId = params.get("bookingId");
  const pidx = params.get("pidx");
  const status = params.get("status");

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const run = async () => {
      const token = localStorage.getItem("token");

      if (!bookingId) {
        setMsg("Missing bookingId in return url.");
        setLoading(false);
        return;
      }

      if (!token) {
        setMsg(
          "You are logged out. Please login and open bookings to verify payment.",
        );
        setLoading(false);
        return;
      }

      try {
        const res = await axios.post(
          `${API_BASE}/payments/khalti/verify`,
          { bookingId, pidx }, // pidx optional but helpful
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const paymentStatus = String(
          res.data?.paymentStatus || "",
        ).toLowerCase();
        const khaltiStatus = res.data?.khaltiStatus;

        if (paymentStatus === "paid") {
          setMsg("Payment successful! Redirecting to your bookings...");
          setTimeout(() => nav("/bookings", { replace: true }), 1200);
        } else if (paymentStatus === "initiated") {
          setMsg(
            `⏳ Payment not completed yet (Khalti: ${khaltiStatus || status || "Initiated"}). You can try again from bookings.`,
          );
          setTimeout(() => nav("/bookings", { replace: true }), 2000);
        } else {
          setMsg(
            `Payment failed/canceled/expired (Khalti: ${khaltiStatus || status || "Failed"}). Redirecting to bookings...`,
          );
          setTimeout(() => nav("/bookings", { replace: true }), 2000);
        }
      } catch (err) {
        setMsg(
          err.response?.data?.message || err.message || "Verification failed",
        );
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [bookingId, pidx, status, nav]);

  return (
    <div className="min-h-screen bg-slate-50 grid place-items-center px-4">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Khalti Payment</h1>

        <div className="mt-3 text-sm text-slate-600">
          {loading ? "Verifying your payment..." : msg}
        </div>

        <div className="mt-4 text-xs text-slate-400">
          Booking ID: {bookingId || "—"} <br />
          pidx: {pidx || "—"} <br />
          Khalti status (from return url): {status || "—"}
        </div>
      </div>
    </div>
  );
}
