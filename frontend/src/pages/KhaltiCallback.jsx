import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";

const API_BASE = "http://localhost:8080/api";

const KhaltiCallback = () => {
  const nav = useNavigate();
  const [params] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true);

        const bookingId = params.get("bookingId");
        const pidx = params.get("pidx"); // Khalti sends this back
        const status = params.get("status");

        if (!bookingId) {
          setMsg("Missing bookingId in callback URL.");
          setLoading(false);
          return;
        }

        // If user cancelled / failed from Khalti side
        if (status && String(status).toLowerCase() !== "completed" && !pidx) {
          setMsg("Payment was not completed.");
          setLoading(false);
          return;
        }

        const token = localStorage.getItem("token");

        // Verify payment in backend
        const res = await axios.post(
          `${API_BASE}/payments/khalti/verify`,
          { bookingId, pidx },
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const paymentStatus = res.data?.bookingPaymentStatus;

        if (String(paymentStatus || "").toLowerCase() === "paid") {
          setMsg("Payment successful! Your booking is now paid.");
          setTimeout(() => nav("/bookings"), 1200);
        } else {
          setMsg(
            `Payment status: ${String(paymentStatus || "unknown").toUpperCase()}`,
          );
        }
      } catch (err) {
        setMsg(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [nav, params]);

  return (
    <div className="min-h-screen bg-slate-50 grid place-items-center p-6">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center">
        <h1 className="text-xl font-bold text-slate-900">Khalti Payment</h1>

        <div className="mt-4 text-sm text-slate-700">
          {loading ? "Verifying payment..." : msg}
        </div>

        {!loading && (
          <button
            type="button"
            onClick={() => nav("/bookings")}
            className="mt-6 rounded-xl bg-[#1E3A5F] px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Go To Bookings
          </button>
        )}
      </div>
    </div>
  );
};

export default KhaltiCallback;
