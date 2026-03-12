import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import FullPageLoading from "../components/common/FullPageLoading";
import PageHeader from "../components/common/PageHeader";

const API_BASE = "http://localhost:8080/api";

const prettyText = (value) => {
  const s = String(value || "").trim();
  if (!s) return "—";
  const normalized = s.replace(/_/g, " ").toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const prettyDriverOption = (value) => {
  const v = String(value || "")
    .trim()
    .toLowerCase();
  if (!v) return "Without Driver";
  if (v === "with_driver") return "With Driver";
  if (v === "without_driver") return "Without Driver";
  if (v === "self_drive") return "Self Drive";
  return prettyText(v);
};

const BookingDetails = () => {
  const nav = useNavigate();
  const { id } = useParams();

  const tokenFromRedux = useSelector((state) => state.auth.token);
  const userFromRedux = useSelector((state) => state.auth.user);
  const token = tokenFromRedux || localStorage.getItem("token");
  const role = userFromRedux?.role || localStorage.getItem("role");

  const isLoggedIn = !!token;
  if (!isLoggedIn) return <Navigate to="/login" replace />;

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: "",
  });
  const [reviewLoading, setReviewLoading] = useState(false);

  const fetchBooking = async () => {
    try {
      setLoading(true);
      setPageError("");

      const res = await axios.get(`${API_BASE}/bookings/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setBooking(res.data.booking);
    } catch (err) {
      setPageError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const statusLower = String(booking?.status || "").toLowerCase();
  const paymentMethodLower = String(booking?.paymentMethod || "").toLowerCase();
  const paymentStatusLower = String(booking?.paymentStatus || "").toLowerCase();

  const isAccepted = statusLower === "accepted";
  const isCompleted = statusLower === "completed";
  const isPaid = paymentStatusLower === "paid";

  const hasReview = !!booking?.review;
  const canReview = role === "customer" && isCompleted && !hasReview;

  const showCashInfo = isAccepted && !isPaid && paymentMethodLower === "cash";
  const showPayNow = isAccepted && !isPaid && paymentMethodLower === "online";

  const total = useMemo(() => {
    return Number(booking?.grandTotal ?? booking?.subtotal ?? 0) || 0;
  }, [booking]);

  const handleCashOnPickup = async () => {
    try {
      await axios.patch(
        `${API_BASE}/bookings/${booking.id}/payment-method`,
        { paymentMethod: "cash" },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      await fetchBooking();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handlePayWithKhalti = async () => {
    try {
      const res = await axios.post(
        `${API_BASE}/payments/khalti/initiate`,
        { bookingId: booking.id },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const paymentUrl = res.data?.paymentUrl;
      if (!paymentUrl) return alert("Payment url not received");

      window.location.href = paymentUrl;
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const downloadInvoicePdf = async () => {
    try {
      const res = await axios.get(
        `${API_BASE}/invoices/bookings/${booking.id}/pdf`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        },
      );

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-booking-${booking.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handleReviewChange = (e) => {
    const { name, value } = e.target;
    setReviewForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmitReview = async () => {
    try {
      setReviewLoading(true);

      await axios.post(
        `${API_BASE}/reviews`,
        {
          bookingId: booking.id,
          rating: Number(reviewForm.rating),
          comment: reviewForm.comment,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      setReviewForm({
        rating: 5,
        comment: "",
      });

      await fetchBooking();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) return <FullPageLoading text="Loading booking..." />;

  if (pageError) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PageHeader
          crumbs={[
            { label: "Home", to: "/" },
            { label: "My Bookings", to: "/bookings" },
          ]}
          current="Booking Details"
        />
        <div className="mx-auto container px-4 py-10">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-700">
            {pageError}
          </div>
        </div>
      </div>
    );
  }

  const v = booking?.vehicle;
  const title = v?.title || `${v?.brand || ""} ${v?.model || ""}`.trim();

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        crumbs={[
          { label: "Home", to: "/" },
          { label: "My Bookings", to: "/bookings" },
        ]}
        current={`Booking #${booking.id}`}
      />

      <div className="mx-auto container px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    Booking ID
                  </div>
                  <div className="text-xl font-bold text-[#1E3A5F]">
                    #{booking.id}
                  </div>
                  <div className="mt-2 text-sm text-slate-700 font-semibold">
                    {title || "Vehicle"}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {String(booking.startDate).slice(0, 10)} →{" "}
                    {String(booking.endDate).slice(0, 10)}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-500">
                    Status
                  </div>
                  <div className="mt-1 inline-flex rounded-full border px-3 py-1 text-xs font-semibold bg-slate-50 border-slate-200 text-slate-700">
                    {prettyText(booking.status)}
                  </div>

                  {isPaid && (
                    <div className="mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold bg-emerald-100 text-emerald-700">
                      Paid
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Info label="Pickup City" value={prettyText(v?.city)} />
                <Info label="Pickup Address" value={v?.pickupAddress || "—"} />
                <Info
                  label="Driver Option"
                  value={prettyDriverOption(booking?.driverOption)}
                />
                <Info
                  label="Payment Method"
                  value={prettyText(booking?.paymentMethod)}
                />
                <Info
                  label="Payment Status"
                  value={prettyText(booking?.paymentStatus)}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="text-sm font-semibold text-[#1E3A5F]">
                Amount Summary
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <Row
                  label="Subtotal"
                  value={`NPR ${Number(booking.subtotal || 0).toLocaleString()}`}
                />
                <Row
                  label="Driver Fee"
                  value={`NPR ${Number(booking.driverFeeTotal || 0).toLocaleString()}`}
                />
                <div className="pt-3 mt-3 border-t border-slate-200 flex items-center justify-between">
                  <div className="font-semibold text-[#1E3A5F]">
                    Grand Total
                  </div>
                  <div className="font-bold text-[#FF6D3A]">
                    NPR {total.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {(isCompleted || hasReview) && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="text-sm font-semibold text-[#1E3A5F]">
                  Review
                </div>

                {hasReview ? (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-700">
                        Your Rating:
                      </span>
                      <span className="text-amber-500">
                        {"★".repeat(Number(booking.review.rating || 0))}
                      </span>
                    </div>

                    <div className="mt-3 text-sm text-slate-700">
                      {booking.review.comment || "No comment provided."}
                    </div>
                  </div>
                ) : canReview ? (
                  <div className="mt-4 space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Rating
                      </label>
                      <select
                        name="rating"
                        value={reviewForm.rating}
                        onChange={handleReviewChange}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-300"
                      >
                        <option value={5}>5 - Excellent</option>
                        <option value={4}>4 - Very Good</option>
                        <option value={3}>3 - Good</option>
                        <option value={2}>2 - Poor</option>
                        <option value={1}>1 - Very Bad</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Comment
                      </label>
                      <textarea
                        name="comment"
                        rows="4"
                        value={reviewForm.comment}
                        onChange={handleReviewChange}
                        placeholder="Share your experience with this vehicle"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-300"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleSubmitReview}
                      disabled={reviewLoading}
                      className="rounded-xl bg-[#1E3A5F] px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                      {reviewLoading ? "Submitting..." : "Submit Review"}
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="text-sm font-semibold text-[#1E3A5F]">
                Actions
              </div>

              <button
                type="button"
                onClick={() => nav(`/vehicles/${booking.vehicleId}`)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
              >
                View Vehicle
              </button>

              {!isAccepted && !isCompleted && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                  Payment actions will appear after the owner accepts the
                  booking.
                </div>
              )}

              {isAccepted && !isPaid && (
                <>
                  <button
                    type="button"
                    onClick={handleCashOnPickup}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
                  >
                    Select Cash on Pickup
                  </button>

                  {showPayNow ? (
                    <button
                      type="button"
                      onClick={handlePayWithKhalti}
                      className="w-full rounded-xl bg-[#FF6D3A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#ff5b20]"
                    >
                      Pay Now (Khalti)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        axios
                          .patch(
                            `${API_BASE}/bookings/${booking.id}/payment-method`,
                            { paymentMethod: "online" },
                            {
                              headers: {
                                Authorization: `Bearer ${token}`,
                              },
                            },
                          )
                          .then(fetchBooking)
                          .catch((err) =>
                            alert(err.response?.data?.message || err.message),
                          )
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
                    >
                      Select Online Payment
                    </button>
                  )}

                  {showCashInfo && (
                    <div className="text-xs text-slate-600">
                      Cash selected. Pay at pickup.
                    </div>
                  )}

                  {showPayNow && (
                    <div className="text-xs text-slate-600">
                      Online selected. Click Pay Now to continue.
                    </div>
                  )}
                </>
              )}

              {isPaid && (
                <button
                  type="button"
                  onClick={downloadInvoicePdf}
                  className="w-full rounded-xl bg-[#1E3A5F] px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Download Invoice (PDF)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function Info({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-slate-800">
        {String(value)}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <div className="text-slate-600">{label}</div>
      <div className="font-semibold text-slate-800">{value}</div>
    </div>
  );
}

export default BookingDetails;
