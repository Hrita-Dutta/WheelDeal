import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { NavLink, Navigate, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import FullPageLoading from "../components/common/FullPageLoading";
import PageHeader from "../components/common/PageHeader";
import { showSuccess, showError } from "../utils/toast";

const API_BASE = "http://localhost:8080/api";

const getPaymentUi = ({ isAccepted, isPaid, paymentMethodLower, paymentStatusLower }) => {
  if (isPaid) {
    return {
      tone: "emerald",
      title: "Payment completed",
      description: "This booking is confirmed and fully paid.",
    };
  }

  if (!isAccepted) {
    return {
      tone: "slate",
      title: "Waiting for owner approval",
      description: "Payment actions will appear once the owner accepts this request.",
    };
  }

  if (paymentMethodLower === "cash") {
    return {
      tone: "amber",
      title: "Cash on pickup selected",
      description: "Pay the amount in cash when you pick up the vehicle.",
    };
  }

  if (paymentMethodLower === "online" && paymentStatusLower === "initiated") {
    return {
      tone: "amber",
      title: "Online payment in progress",
      description: "Continue your Khalti payment. Payment method is locked until completion or failure.",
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

const Bookings = () => {
  const nav = useNavigate();
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const userFromRedux = useSelector((state) => state.auth.user);

  const token = tokenFromRedux || localStorage.getItem("token");
  const role = userFromRedux?.role || localStorage.getItem("role");

  const isLoggedIn = !!token;

  if (isLoggedIn && role && role !== "customer") {
    return <Navigate to="/unauthorized" replace />;
  }

  const [activeTab, setActiveTab] = useState("All");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [actionType, setActionType] = useState("");

  const tabs = ["All", "Accepted", "Pending", "Rejected", "Cancelled"];

  const filtered = useMemo(() => {
    if (activeTab === "All") return bookings;
    return bookings.filter(
      (b) => String(b.status || "").toLowerCase() === activeTab.toLowerCase(),
    );
  }, [bookings, activeTab]);

  const bookingSummary = useMemo(() => {
    const accepted = bookings.filter(
      (b) => String(b.status || "").toLowerCase() === "accepted",
    ).length;
    const pending = bookings.filter(
      (b) => String(b.status || "").toLowerCase() === "pending",
    ).length;
    const completed = bookings.filter(
      (b) => String(b.status || "").toLowerCase() === "completed",
    ).length;
    const paid = bookings.filter(
      (b) => String(b.paymentStatus || "").toLowerCase() === "paid",
    ).length;

    return { accepted, pending, completed, paid };
  }, [bookings]);

  const statusBadge = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "accepted") return "bg-emerald-100 text-emerald-700";
    if (s === "pending") return "bg-amber-100 text-amber-700";
    if (s === "rejected") return "bg-rose-100 text-rose-700";
    if (s === "cancelled") return "bg-slate-100 text-slate-700";
    return "bg-slate-100 text-slate-700";
  };

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        setPageError("");

        const res = await axios.get(`${API_BASE}/bookings/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setBookings(res.data.bookings || []);
      } catch (err) {
        setPageError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchBookings();
    else setLoading(false);
  }, [token]);

  const refreshBookings = async () => {
    const res = await axios.get(`${API_BASE}/bookings/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setBookings(res.data.bookings || []);
  };

  const handleCancel = async (bookingId) => {
    try {
      setActionLoadingId(bookingId);
      setActionType("cancel");

      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: "cancelled" } : b,
        ),
      );

      await axios.patch(
        `${API_BASE}/bookings/${bookingId}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );

      showSuccess("Booking cancelled successfully");
    } catch (err) {
      setPageError(err.response?.data?.message || err.message);
      showError(err.response?.data?.message || err.message);

      try {
        await refreshBookings();
      } catch (_) {}
    } finally {
      setActionLoadingId(null);
      setActionType("");
    }
  };

  const updatePaymentMethod = async (bookingId, paymentMethod) => {
    try {
      setActionLoadingId(bookingId);
      setActionType(paymentMethod);

      await axios.patch(
        `${API_BASE}/bookings/${bookingId}/payment-method`,
        { paymentMethod },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      await refreshBookings();
      showSuccess(
        paymentMethod === "online"
          ? "Online payment selected"
          : "Cash on pickup selected",
      );
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
      setActionType("");
    }
  };

  const handlePayWithKhalti = async (bookingId) => {
    try {
      setActionLoadingId(bookingId);
      setActionType("khalti");

      const res = await axios.post(
        `${API_BASE}/payments/khalti/initiate`,
        { bookingId },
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
      setActionLoadingId(null);
      setActionType("");
    }
  };

  const handleCashOnPickup = async (bookingId) => {
    await updatePaymentMethod(bookingId, "cash");
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-300 mx-auto px-4 py-14">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
            <h1 className="text-3xl font-bold text-slate-900">My Bookings</h1>
            <p className="mt-2 text-sm text-slate-500">
              Please log in to view and manage your bookings.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <NavLink
                to="/login"
                className="px-6 py-3 rounded-xl bg-[#1E3A5F] text-white font-semibold hover:bg-slate-800 transition"
              >
                Log In
              </NavLink>

              <NavLink
                to="/register"
                className="px-6 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-100 transition"
              >
                Create Account
              </NavLink>
            </div>

            <div className="mt-6 text-xs text-slate-400">
              After logging in, you’ll see all your bookings here.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) return <FullPageLoading text="Loading your bookings..." />;

  return (
    <div className="min-h-screen bg-slate-50 ">
      <PageHeader
        crumbs={[
          { label: "Home", to: "/" },
          { label: "My Bookings", to: "/bookings" },
        ]}
        current="My Bookings"
      />

      <div className="mx-auto container px-4 py-8 ">
        {pageError && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
            {pageError}
          </div>
        )}

        <div className="mb-6 rounded-3xl bg-[linear-gradient(135deg,#1E3A5F_0%,#355b86_100%)] p-6 text-white shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
                Booking center
              </div>
              <h1 className="mt-2 text-2xl font-semibold">
                Track your requests, approvals, and payment steps.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
                Pending bookings can still be cancelled. Accepted bookings move
                into payment selection and trip preparation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => nav("/vehicles")}
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100"
            >
              Browse More Vehicles
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard label="Total Bookings" value={bookings.length} />
            <SummaryCard
              label="Active Trips"
              value={bookingSummary.accepted}
            />
            <SummaryCard
              label="Pending Requests"
              value={bookingSummary.pending}
            />
            <SummaryCard label="Paid Bookings" value={bookingSummary.paid} />
          </div>
        </div>

        <div className="flex gap-6 border-b border-slate-200 mb-6 ">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-semibold transition ${
                activeTab === tab
                  ? "text-[#1E3A5F] border-b-2 border-[#1E3A5F]"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="space-y-5 ">
          {filtered.map((b) => {
            const v = b.vehicle;
            const title =
              v?.title || `${v?.brand || ""} ${v?.model || ""}`.trim();
            const img =
              (Array.isArray(v?.imageUrls) && v.imageUrls.find(Boolean)) ||
              v?.imageUrl ||
              null;

            const total =
              Number(b.grandTotal ?? b.totalPrice ?? b.subtotal ?? 0) || 0;

            const statusLower = String(b.status || "").toLowerCase();
            const paymentMethodLower = String(
              b.paymentMethod || "",
            ).toLowerCase();
            const paymentStatusLower = String(
              b.paymentStatus || "",
            ).toLowerCase();

            const isAccepted = statusLower === "accepted";
            const isPaid = paymentStatusLower === "paid";
            const canSelectPaymentMethod =
              isAccepted &&
              ["unpaid", "failed"].includes(paymentStatusLower || "unpaid");
            const canContinueOnlinePayment =
              isAccepted &&
              !isPaid &&
              paymentMethodLower === "online" &&
              ["unpaid", "initiated", "failed"].includes(
                paymentStatusLower || "unpaid",
              );
            const canModifyBooking =
              ["pending", "accepted"].includes(statusLower) &&
              !isPaid &&
              (statusLower !== "accepted" ||
                ["unpaid", "failed"].includes(
                  paymentStatusLower || "unpaid",
                ));
            const paymentUi = getPaymentUi({
              isAccepted,
              isPaid,
              paymentMethodLower,
              paymentStatusLower,
            });

            return (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex min-w-0 flex-1 gap-4 items-start">
                    <div className="h-28 w-44 shrink-0 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    {img ? (
                      <img
                        src={img}
                        alt={title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full grid place-items-center text-slate-400 text-sm">
                        No image
                      </div>
                    )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                          Booking #{b.id}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadge(
                            b.status,
                          )}`}
                        >
                          {String(b.status || "").toUpperCase()}
                        </span>

                        {isPaid && (
                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                            PAID
                          </span>
                        )}
                      </div>

                      <div className="line-clamp-1 text-sm font-semibold text-[#1E3A5F]">
                        {title || "Vehicle"}
                      </div>

                      <div className="mt-1 line-clamp-1 text-xs text-slate-500">
                        {v?.year ? `${v.year} Model • ` : ""}
                        {v?.vehicleType ? v.vehicleType.toUpperCase() : ""}
                        {v?.city ? ` • ${v.city}` : ""}
                      </div>

                      <div className="mt-2 text-sm text-slate-700">
                        <div className="text-xs font-semibold text-slate-500">
                          Rental Period
                        </div>
                        {String(b.startDate).slice(0, 10)} →{" "}
                        {String(b.endDate).slice(0, 10)}
                      </div>

                      {v?.pickupAddress && (
                        <div className="mt-1.5 text-sm text-slate-700">
                          <div className="text-xs font-semibold text-slate-500">
                            Pickup Location
                          </div>
                          {v.city}, {v.pickupAddress}
                        </div>
                      )}

                      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-full border px-3 py-1 font-semibold ${paymentToneClass[paymentUi.tone]}`}
                        >
                          {paymentUi.title}
                        </span>

                        {isAccepted && !isPaid && paymentMethodLower && (
                          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-semibold text-slate-600">
                            {paymentMethodLower === "cash"
                              ? "Cash"
                              : "Online"}{" "}
                            • {paymentStatusLower || "unpaid"}
                          </span>
                        )}
                      </div>

                      {!isPaid && (
                        <div className="mt-1.5 line-clamp-2 text-xs text-slate-500">
                          {paymentUi.description}
                        </div>
                      )}
                    </div>
                  </div>

                <div className="w-full border-t border-slate-100 pt-3 md:w-[210px] md:shrink-0 md:border-t-0 md:border-l md:border-slate-100 md:pl-4 md:pt-0">
                    <div className="md:text-right">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                        Total Price
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-800">
                        NPR {total.toLocaleString()}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-col gap-2 md:items-end">
                      <div className="flex w-full flex-wrap gap-2 md:justify-end">
                        <button
                          type="button"
                          onClick={() => nav(`/bookings/${b.id}`)}
                          className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold hover:bg-slate-50"
                        >
                          View Details
                        </button>

                        {canModifyBooking && (
                          <button
                            type="button"
                            onClick={() => nav(`/bookings/${b.id}`)}
                            className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-[#1E3A5F] hover:bg-slate-50"
                          >
                            Modify Dates
                          </button>
                        )}

                        {statusLower === "pending" && (
                          <button
                            type="button"
                            onClick={() => handleCancel(b.id)}
                            disabled={
                              actionLoadingId === b.id && actionType === "cancel"
                            }
                            className="rounded-lg bg-rose-100 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-200 disabled:opacity-60"
                          >
                            {actionLoadingId === b.id && actionType === "cancel"
                              ? "Cancelling..."
                              : "Cancel"}
                          </button>
                        )}
                      </div>

                      <div className="flex w-full flex-wrap gap-2 md:justify-end">
                        {canContinueOnlinePayment && (
                          <button
                            type="button"
                            onClick={() => handlePayWithKhalti(b.id)}
                            disabled={actionLoadingId === b.id}
                            className="rounded-lg bg-[#FF6D3A] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#ff5b20] disabled:opacity-60"
                          >
                            {actionLoadingId === b.id && actionType === "khalti"
                              ? "Redirecting..."
                              : paymentStatusLower === "initiated"
                                ? "Continue Payment"
                                : "Pay Now"}
                          </button>
                        )}

                        {isAccepted &&
                          !isPaid &&
                          canSelectPaymentMethod && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleCashOnPickup(b.id)}
                                disabled={actionLoadingId === b.id}
                                className={`rounded-lg px-3.5 py-2 text-sm font-semibold disabled:opacity-60 ${
                                  paymentMethodLower === "cash"
                                    ? "border border-amber-200 bg-amber-50 text-amber-700"
                                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {actionLoadingId === b.id && actionType === "cash"
                                  ? "Selecting..."
                                  : !paymentMethodLower
                                    ? "Cash on Pickup"
                                  : paymentMethodLower === "cash"
                                    ? "Cash Selected"
                                    : "Switch to Cash"}
                              </button>

                              {paymentMethodLower !== "online" && (
                                <button
                                  type="button"
                                  onClick={() => updatePaymentMethod(b.id, "online")}
                                  disabled={actionLoadingId === b.id}
                                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                                >
                                  {actionLoadingId === b.id && actionType === "online"
                                    ? "Selecting..."
                                    : !paymentMethodLower
                                      ? "Online Payment"
                                      : "Switch to Online"}
                                </button>
                              )}
                            </>
                          )}
                      </div>

                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="text-lg font-semibold text-[#1E3A5F]">
              {activeTab === "All"
                ? "You have not made a booking yet"
                : `No ${activeTab.toLowerCase()} bookings right now`}
            </div>
            <div className="mt-2 text-sm text-slate-500">
              {activeTab === "All"
                ? "Once you request a vehicle, it will appear here with its payment and approval status."
                : "Try another tab to review the rest of your booking activity."}
            </div>
            <button
              type="button"
              onClick={() => nav("/vehicles")}
              className="mt-5 rounded-xl bg-[#1E3A5F] px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Find a Vehicle
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300">
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold text-white">{value}</div>
    </div>
  );
}

export default Bookings;
