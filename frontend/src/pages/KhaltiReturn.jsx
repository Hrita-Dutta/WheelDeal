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
    <div className="min-h-screen bg-slate-50 grid place-items-center px-4">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Khalti Payment</h1>

        <div className="mt-3 text-sm text-slate-600">
          {loading ? "Verifying your payment..." : msg}
        </div>

        <div className="mt-4 text-xs text-slate-400">
          Booking ID: {bookingId || "—"} <br />
          pidx: {pidx || "—"} <br />
          Khalti status (from return url): {statusFromUrl || "—"}
        </div>

        {bookingId && (
          <button
            type="button"
            onClick={() => nav(`/bookings/${bookingId}`)}
            className="mt-5 w-full rounded-xl bg-[#1E3A5F] px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Go to Booking Details
          </button>
        )}
      </div>
    </div>
  );
}
