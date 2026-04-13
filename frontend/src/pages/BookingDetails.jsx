import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import FullPageLoading from "../components/common/FullPageLoading";
import PageHeader from "../components/common/PageHeader";
import { showSuccess, showError } from "../utils/toast";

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

const getPaymentUi = ({ isAccepted, isPaid, paymentMethodLower, paymentStatusLower }) => {
  if (!isAccepted) {
    return {
      tone: "slate",
      title: "Waiting for approval",
      description: "Payment actions will appear once the owner accepts the booking.",
    };
  }

  if (isPaid) {
    return {
      tone: "emerald",
      title: "Payment completed",
      description: "This booking is confirmed and fully paid.",
    };
  }

  if (paymentMethodLower === "cash") {
    return {
      tone: "amber",
      title: "Cash on pickup selected",
      description: "Pay the booking amount in cash when you collect the vehicle.",
    };
  }

  if (paymentMethodLower === "online" && paymentStatusLower === "initiated") {
    return {
      tone: "amber",
      title: "Online payment in progress",
      description: "Continue your Khalti payment. You cannot switch methods unless payment fails.",
    };
  }

  if (paymentMethodLower === "online") {
    return {
      tone: "blue",
      title: "Online payment selected",
      description: "Complete payment now to finalize this accepted booking.",
    };
  }

  return {
    tone: "blue",
    title: "Choose payment method",
    description: "Select cash on pickup or online payment to continue.",
  };
};

const paymentToneClass = {
  slate: "border-slate-200 bg-slate-50 text-slate-700",
  blue: "border-[#1E3A5F]/15 bg-[#1E3A5F]/5 text-[#1E3A5F]",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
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
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [onlineSelectLoading, setOnlineSelectLoading] = useState(false);
  const [modifyLoading, setModifyLoading] = useState(false);
  const [modifyForm, setModifyForm] = useState({
    startDate: "",
    endDate: "",
  });

  const fetchBooking = async () => {
    try {
      setLoading(true);
      setPageError("");

      const res = await axios.get(`${API_BASE}/bookings/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setBooking(res.data.booking);
      setModifyForm({
        startDate: String(res.data.booking?.startDate || "").slice(0, 10),
        endDate: String(res.data.booking?.endDate || "").slice(0, 10),
      });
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
  const canSelectPaymentMethod =
    isAccepted && ["unpaid", "failed"].includes(paymentStatusLower || "unpaid");
  const canContinueOnlinePayment =
    isAccepted &&
    !isPaid &&
    paymentMethodLower === "online" &&
    ["unpaid", "initiated", "failed"].includes(paymentStatusLower || "unpaid");

  const hasReview = !!booking?.review;
  const canReview = role === "customer" && isCompleted && !hasReview;
  const canModifyBooking =
    role === "customer" &&
    ["pending", "accepted"].includes(statusLower) &&
    !isPaid &&
    (statusLower !== "accepted" ||
      ["unpaid", "failed"].includes(paymentStatusLower || "unpaid"));

  const showCashInfo =
    isAccepted &&
    paymentMethodLower === "cash" &&
    paymentStatusLower === "unpaid";
  const paymentUi = getPaymentUi({
    isAccepted,
    isPaid,
    paymentMethodLower,
    paymentStatusLower,
  });

  const total = useMemo(() => {
    return Number(booking?.grandTotal ?? booking?.subtotal ?? 0) || 0;
  }, [booking]);

  const nextStep = useMemo(() => {
    if (!booking) return "";
    if (statusLower === "pending") {
      return "Waiting for the owner to review your booking request.";
    }
    if (statusLower === "accepted" && paymentStatusLower === "paid") {
      return "Your booking is confirmed and paid. Keep the invoice ready for pickup.";
    }
    if (statusLower === "accepted" && paymentMethodLower === "cash") {
      return "Your booking is accepted. Pay the amount in cash at pickup.";
    }
    if (statusLower === "accepted") {
      return "Your booking is accepted. Complete payment to finalize the trip.";
    }
    if (statusLower === "completed") {
      return hasReview
        ? "This trip is completed and your review has been submitted."
        : "This trip is completed. You can leave a review now.";
    }
    if (statusLower === "cancelled") {
      return "This booking was cancelled and is no longer active.";
    }
    if (statusLower === "rejected") {
      return "The owner rejected this request. You can browse another vehicle anytime.";
    }
    return "Review the booking details below.";
  }, [
    booking,
    statusLower,
    paymentStatusLower,
    paymentMethodLower,
    hasReview,
  ]);

  const handleCashOnPickup = async () => {
    try {
      setPaymentLoading(true);

      await axios.patch(
        `${API_BASE}/bookings/${booking.id}/payment-method`,
        { paymentMethod: "cash" },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      showSuccess("Cash on pickup selected successfully");
      await fetchBooking();
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleSelectOnlinePayment = async () => {
    try {
      setOnlineSelectLoading(true);

      await axios.patch(
        `${API_BASE}/bookings/${booking.id}/payment-method`,
        { paymentMethod: "online" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showSuccess("Online payment selected");
      await fetchBooking();
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setOnlineSelectLoading(false);
    }
  };

  const handlePayWithKhalti = async () => {
    try {
      setPaymentLoading(true);

      const res = await axios.post(
        `${API_BASE}/payments/khalti/initiate`,
        { bookingId: booking.id },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const paymentUrl = res.data?.paymentUrl;

      if (!paymentUrl) {
        showError("Payment URL not received");
        return;
      }

      showSuccess("Redirecting to Khalti...");
      window.location.href = paymentUrl;
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setPaymentLoading(false);
    }
  };

  const downloadInvoicePdf = async () => {
    try {
      setInvoiceLoading(true);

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

      showSuccess("Invoice downloaded successfully");
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setInvoiceLoading(false);
    }
  };

  const handleModifyChange = (e) => {
    const { name, value } = e.target;
    setModifyForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleModifyBooking = async () => {
    try {
      if (!modifyForm.startDate || !modifyForm.endDate) {
        showError("Please choose both start and end dates");
        return;
      }

      setModifyLoading(true);

      const res = await axios.patch(
        `${API_BASE}/bookings/${booking.id}/modify`,
        {
          startDate: modifyForm.startDate,
          endDate: modifyForm.endDate,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      showSuccess(res.data?.message || "Booking updated successfully");
      await fetchBooking();
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setModifyLoading(false);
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

      showSuccess("Review submitted successfully");
      await fetchBooking();
    } catch (err) {
      showError(err.response?.data?.message || err.message);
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
        <div className="mb-6 rounded-3xl bg-[linear-gradient(135deg,#1E3A5F_0%,#345b86_100%)] p-6 text-white shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
                Booking lifecycle
              </div>
              <div className="mt-2 text-2xl font-semibold">
                Booking #{booking.id}
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
                {nextStep}
              </p>
            </div>
            <button
              type="button"
              onClick={() => nav("/bookings")}
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] hover:bg-slate-100"
            >
              Back to My Bookings
            </button>
          </div>
        </div>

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

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="text-sm font-semibold text-[#1E3A5F]">
                Booking Progress
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <StepCard
                  label="Request"
                  active={["pending", "accepted", "completed"].includes(
                    statusLower,
                  )}
                  description="Booking has been submitted."
                />
                <StepCard
                  label="Approval"
                  active={["accepted", "completed"].includes(statusLower)}
                  description="Owner confirms the vehicle for your dates."
                />
                <StepCard
                  label="Payment / Trip"
                  active={
                    ["paid", "unpaid", "initiated", "failed"].includes(
                      paymentStatusLower,
                    ) && statusLower !== "pending"
                  }
                  description="Choose payment after acceptance and continue to pickup."
                />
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
              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Next step
                </div>
                <div className="mt-2 text-sm font-semibold text-[#1E3A5F]">
                  {nextStep}
                </div>
              </div>

              <div className="text-sm font-semibold text-[#1E3A5F]">Actions</div>

              <div
                className={`rounded-xl border p-4 text-sm ${paymentToneClass[paymentUi.tone]}`}
              >
                <div className="font-semibold">{paymentUi.title}</div>
                <div className="mt-1 text-xs leading-5">{paymentUi.description}</div>
              </div>

              <button
                type="button"
                onClick={() => nav(`/vehicles/${booking.vehicleId}`)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
              >
                View Vehicle
              </button>

              {canModifyBooking && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#1E3A5F]">
                        Modify Dates
                      </div>
                      <div className="mt-1 text-xs leading-5 text-slate-500">
                        Update dates before payment is locked. Accepted bookings
                        will go back for owner review.
                      </div>
                    </div>
                    <div className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
                      Before payment
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Start Date
                      </label>
                      <input
                        type="date"
                        name="startDate"
                        value={modifyForm.startDate}
                        onChange={handleModifyChange}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        End Date
                      </label>
                      <input
                        type="date"
                        name="endDate"
                        value={modifyForm.endDate}
                        onChange={handleModifyChange}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-300"
                      />
                    </div>
                  </div>

                  <div className="mt-3 grid gap-2">
                    <button
                      type="button"
                      onClick={handleModifyBooking}
                      disabled={modifyLoading}
                      className="w-full rounded-xl bg-[#1E3A5F] px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                      {modifyLoading ? "Updating..." : "Save New Dates"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setModifyForm({
                          startDate: String(booking.startDate || "").slice(0, 10),
                          endDate: String(booking.endDate || "").slice(0, 10),
                        })
                      }
                      disabled={modifyLoading}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60"
                    >
                      Reset Dates
                    </button>
                  </div>
                </div>
              )}

              {isAccepted && !isPaid && (
                <>
                  {canSelectPaymentMethod && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                        Payment Method
                      </div>
                      <div className="mt-3 grid gap-2">
                        <button
                          type="button"
                          onClick={handleCashOnPickup}
                          disabled={paymentLoading || onlineSelectLoading}
                          className={`w-full rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60 ${
                            paymentMethodLower === "cash"
                              ? "border border-amber-200 bg-amber-50 text-amber-700"
                              : "border border-slate-200 bg-white hover:bg-slate-50"
                          }`}
                        >
                          {paymentLoading && paymentMethodLower !== "online"
                            ? "Processing..."
                            : !paymentMethodLower
                              ? "Cash on Pickup"
                            : paymentMethodLower === "cash"
                              ? "Cash Selected"
                              : "Switch to Cash"}
                        </button>
                        {paymentMethodLower !== "online" && (
                          <button
                            type="button"
                            onClick={handleSelectOnlinePayment}
                            disabled={onlineSelectLoading || paymentLoading}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60"
                          >
                            {onlineSelectLoading
                              ? "Selecting..."
                              : !paymentMethodLower
                                ? "Online Payment"
                                : "Switch to Online"}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {canContinueOnlinePayment && paymentMethodLower === "online" ? (
                    <button
                      type="button"
                      onClick={handlePayWithKhalti}
                      disabled={paymentLoading}
                      className="w-full rounded-xl bg-[#FF6D3A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#ff5b20] disabled:opacity-60"
                    >
                      {paymentLoading
                        ? "Redirecting..."
                        : paymentStatusLower === "initiated"
                          ? "Continue Payment (Khalti)"
                          : "Pay Now (Khalti)"}
                    </button>
                  ) : null}

                  {showCashInfo && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
                      Cash selected. No further payment step is needed until pickup.
                    </div>
                  )}

                  {canContinueOnlinePayment && paymentMethodLower === "online" && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                      Online selected. Click{" "}
                      {paymentStatusLower === "initiated" ? "Continue Payment" : "Pay Now"}{" "}
                      to continue.
                    </div>
                  )}
                </>
              )}

              {isPaid && (
                <button
                  type="button"
                  onClick={downloadInvoicePdf}
                  disabled={invoiceLoading}
                  className="w-full rounded-xl bg-[#1E3A5F] px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {invoiceLoading ? "Downloading..." : "Download Invoice (PDF)"}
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

function StepCard({ label, description, active }) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        active
          ? "border-[#1E3A5F]/20 bg-[#1E3A5F]/5"
          : "border-slate-200 bg-slate-50"
      }`}
    >
      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </div>
      <div className="mt-2 text-sm leading-6 text-slate-600">{description}</div>
    </div>
  );
}

export default BookingDetails;
