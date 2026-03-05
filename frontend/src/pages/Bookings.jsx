import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { NavLink, Navigate, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import FullPageLoading from "../components/common/FullPageLoading";
import PageHeader from "../components/common/PageHeader";

const API_BASE = "http://localhost:8080/api";

const Bookings = () => {
  const nav = useNavigate();
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const userFromRedux = useSelector((state) => state.auth.user);

  const token = tokenFromRedux || localStorage.getItem("token");
  const role = userFromRedux?.role || localStorage.getItem("role");

  const isLoggedIn = !!token;

  // For customer
  if (isLoggedIn && role && role !== "customer") {
    return <Navigate to="/unauthorized" replace />;
  }

  const [activeTab, setActiveTab] = useState("All");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const tabs = ["All", "Accepted", "Pending", "Rejected", "Cancelled"];

  const filtered = useMemo(() => {
    if (activeTab === "All") return bookings;
    return bookings.filter(
      (b) => String(b.status || "").toLowerCase() === activeTab.toLowerCase(),
    );
  }, [bookings, activeTab]);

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
      // optimistic UI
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
    } catch (err) {
      setPageError(err.response?.data?.message || err.message);

      try {
        await refreshBookings();
      } catch (_) {}
    }
  };

  const updatePaymentMethod = async (bookingId, paymentMethod) => {
    try {
      await axios.patch(
        `${API_BASE}/bookings/${bookingId}/payment-method`,
        { paymentMethod },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      await refreshBookings();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handlePayWithKhalti = async (bookingId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.post(
        `${API_BASE}/payments/khalti/initiate`,
        { bookingId },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const paymentUrl = res.data?.paymentUrl;

      if (!paymentUrl) {
        alert("Payment url not received");
        return;
      }

      window.location.href = paymentUrl;
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handleCashOnPickup = async (bookingId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.post(
        `${API_BASE}/payments/cash`,
        { bookingId },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const updated = res.data?.booking;

      if (updated?.id) {
        setBookings((prev) =>
          prev.map((b) => (b.id === updated.id ? { ...b, ...updated } : b)),
        );
      } else {
        await refreshBookings();
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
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

        {/* Tabs */}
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

        {/* List */}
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
            const showPayNow =
              isAccepted && !isPaid && paymentMethodLower === "online";
            const showCashInfo =
              isAccepted && !isPaid && paymentMethodLower === "cash";

            return (
              <div
                key={b.id}
                className=" bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col md:flex-row gap-5 justify-between"
              >
                {/* Left */}
                <div className="flex gap-5 items-center">
                  <div className="w-44 h-28 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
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

                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700">
                        Booking #{b.id}
                      </span>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusBadge(
                          b.status,
                        )}`}
                      >
                        {String(b.status || "").toUpperCase()}
                      </span>

                      {isPaid && (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                          PAID
                        </span>
                      )}
                    </div>

                    <div className="text-sm font-semibold text-[#1E3A5F]">
                      {title || "Vehicle"}
                    </div>

                    <div className="mt-1 text-xs text-slate-500">
                      {v?.year ? `${v.year} Model • ` : ""}
                      {v?.vehicleType ? v.vehicleType.toUpperCase() : ""}
                      {v?.city ? ` • ${v.city}` : ""}
                    </div>

                    <div className="mt-3 text-sm text-slate-700">
                      <div className="text-xs font-semibold text-slate-500">
                        Rental Period
                      </div>
                      {String(b.startDate).slice(0, 10)} →{" "}
                      {String(b.endDate).slice(0, 10)}
                    </div>

                    {v?.pickupAddress && (
                      <div className="mt-2 text-sm text-slate-700">
                        <div className="text-xs font-semibold text-slate-500">
                          Pickup Location
                        </div>
                        {v.city}, {v.pickupAddress}
                      </div>
                    )}

                    {isAccepted && !isPaid && (
                      <div className="mt-3 text-xs text-slate-600">
                        Payment method:{" "}
                        <span className="font-semibold">
                          {paymentMethodLower
                            ? paymentMethodLower.toUpperCase()
                            : "NOT SET"}
                        </span>{" "}
                        • Status:{" "}
                        <span className="font-semibold">
                          {paymentStatusLower
                            ? paymentStatusLower.toUpperCase()
                            : "UNPAID"}
                        </span>
                      </div>
                    )}

                    {showCashInfo && (
                      <div className="mt-1 text-xs text-slate-600">
                        Pay by cash on pickup.
                      </div>
                    )}
                  </div>
                </div>

                {/* Right */}
                <div className="min-w-55 flex flex-col items-start md:items-end justify-between gap-4">
                  <div className="md:text-right">
                    <p className="text-sm text-slate-500">Total Price</p>
                    <p className="text-2xl font-bold text-slate-800">
                      NPR {total.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-col md:items-end gap-3 w-full md:w-auto">
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => nav(`/bookings/${b.id}`)}
                        className="px-4 py-2 text-sm font-semibold border border-slate-200 rounded-lg hover:bg-slate-50"
                      >
                        View Details
                      </button>

                      {["pending", "accepted"].includes(statusLower) && (
                        <button
                          type="button"
                          onClick={() => handleCancel(b.id)}
                          className="px-4 py-2 text-sm font-semibold bg-rose-100 text-rose-700 rounded-lg hover:bg-rose-200"
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    {/* Payment actions */}
                    {isAccepted && !isPaid && (
                      <div className="flex flex-wrap gap-2 md:justify-end">
                        <button
                          type="button"
                          onClick={() => handleCashOnPickup(b.id)}
                          className={`px-4 py-2 text-sm font-semibold rounded-lg border ${
                            paymentMethodLower === "cash"
                              ? "bg-[#1E3A5F] text-white border-[#1E3A5F]"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          Cash On Pickup
                        </button>

                        <button
                          type="button"
                          onClick={() => updatePaymentMethod(b.id, "online")}
                          className={`px-4 py-2 text-sm font-semibold rounded-lg border ${
                            paymentMethodLower === "online"
                              ? "bg-[#1E3A5F] text-white border-[#1E3A5F]"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          Pay Online
                        </button>

                        {showPayNow && (
                          <button
                            type="button"
                            onClick={() => handlePayWithKhalti(b.id)}
                            className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#FF6D3A] text-white hover:bg-[#ff5b20]"
                          >
                            Pay Now
                          </button>
                        )}
                      </div>
                    )}

                    {isPaid && (
                      <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 md:text-right">
                        Payment Completed
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            No bookings found.
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;
