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

        const paymentStatus = res.data?.paymentStatus;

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
    <div className="wd-auth-shell grid place-items-center p-6">
      <div className="wd-auth-panel w-full max-w-lg p-8 text-center">
        <span className="wd-kicker">Payment Status</span>
        <h1 className="mt-3 text-xl font-bold text-[var(--wd-primary)]">Khalti Payment</h1>

        <div className="mt-4 text-sm text-[var(--wd-text)]">
          {loading ? "Verifying payment..." : msg}
        </div>

        {!loading && (
          <button
            type="button"
            onClick={() => nav("/bookings")}
            className="wd-btn-secondary mt-6 px-5 py-3 text-sm"
          >
            Go To Bookings
          </button>
        )}
      </div>
    </div>
  );
};

export default KhaltiCallback;
