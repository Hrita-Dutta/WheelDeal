import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { FaClock } from "react-icons/fa6";

const API_BASE = "http://localhost:8080/api";

export default function KhaltiReturn() {
  const nav = useNavigate();
  const [params] = useSearchParams();

  const bookingId = params.get("bookingId");
  const pidx = params.get("pidx"); // optional
  const statusFromUrl = params.get("status"); // optional

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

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
          "You are logged out. Please login and verify from booking details.",
        );
        setLoading(false);

        setTimeout(() => nav("/login", { replace: true }), 1500);
        return;
      }

      try {
        const res = await axios.post(
          `${API_BASE}/payments/khalti/verify`,
          { bookingId, pidx: pidx || undefined },
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const paymentStatus = String(
          res.data?.paymentStatus || "",
        ).toLowerCase();

        const khaltiStatus = String(
          res.data?.khaltiStatus || statusFromUrl || "",
        ).trim();

        if (paymentStatus === "paid") {
          setMsg(
            <>
              <FaCheckCircle className="inline mr-2 text-green-500" />
              Payment successful! Redirecting to booking details...
            </>,
          );

          setTimeout(
            () => nav(`/bookings/${bookingId}`, { replace: true }),
            1200,
          );
          return;
        }

        if (paymentStatus === "initiated" || paymentStatus === "unpaid") {
          setMsg(
            <>
              <FaClock className="inline mr-2 text-yellow-500" />
              Payment not completed yet (Khalti: {khaltiStatus || "Initiated"}).
              Redirecting to booking details...
            </>,
          );

          setTimeout(
            () => nav(`/bookings/${bookingId}`, { replace: true }),
            2000,
          );
          return;
        }

        setMsg(
          <>
            <FaTimesCircle className="inline mr-2 text-red-500" />
            Payment failed/canceled/expired (Khalti: {khaltiStatus || "Failed"}
            ). Redirecting to booking details...
          </>,
        );

        setTimeout(
          () => nav(`/bookings/${bookingId}`, { replace: true }),
          2000,
        );
      } catch (err) {
        setMsg(
          err.response?.data?.message || err.message || "Verification failed",
        );
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [bookingId, pidx, statusFromUrl, nav]);

  return (
    <div className="wd-auth-shell grid place-items-center px-4">
      <div className="wd-auth-panel w-full max-w-xl p-8">
        <span className="wd-kicker">Payment Status</span>
        <h1 className="mt-3 text-xl font-bold text-[var(--wd-primary)]">Khalti Payment</h1>

        <div className="mt-3 text-sm text-[var(--wd-text-muted)]">
          {loading ? "Verifying your payment..." : msg}
        </div>

        <div className="mt-4 rounded-xl border border-[var(--wd-border)] bg-[var(--wd-surface-muted)] px-4 py-3 text-xs text-[var(--wd-text-muted)]">
          Booking ID: {bookingId || "—"} <br />
          pidx: {pidx || "—"} <br />
          Khalti status (from return url): {statusFromUrl || "—"}
        </div>

        {bookingId && (
          <button
            type="button"
            onClick={() => nav(`/bookings/${bookingId}`)}
            className="wd-btn-secondary mt-5 w-full px-4 py-3 text-sm"
          >
            Go to Booking Details
          </button>
        )}
      </div>
    </div>
  );
}
