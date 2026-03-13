import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const API_BASE = "http://localhost:8080/api";
const ITEMS_PER_PAGE = 10;

const prettyText = (value) => {
  const s = String(value || "").trim();
  if (!s) return "—";
  const normalized = s.replace(/_/g, " ").toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString();
};

const CustomerPayments = () => {
  const nav = useNavigate();

  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setPageError("");

      const res = await axios.get(`${API_BASE}/bookings/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBookings(res.data.bookings || []);
    } catch (err) {
      setPageError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchBookings();
  }, [token]);

  const paymentBookings = useMemo(() => {
    return [...bookings].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
  }, [bookings]);

  const totalPages = Math.max(
    1,
    Math.ceil(paymentBookings.length / ITEMS_PER_PAGE),
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedBookings = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return paymentBookings.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [paymentBookings, currentPage]);

  const startItem =
    paymentBookings.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(
    currentPage * ITEMS_PER_PAGE,
    paymentBookings.length,
  );

  const stats = useMemo(() => {
    const total = paymentBookings.length;
    const paid = paymentBookings.filter(
      (b) => String(b.paymentStatus).toLowerCase() === "paid",
    ).length;
    const unpaid = paymentBookings.filter((b) =>
      ["unpaid", "initiated", "failed"].includes(
        String(b.paymentStatus).toLowerCase(),
      ),
    ).length;

    const totalSpent = paymentBookings
      .filter((b) => String(b.paymentStatus).toLowerCase() === "paid")
      .reduce((sum, b) => sum + Number(b.grandTotal || 0), 0);

    return { total, paid, unpaid, totalSpent };
  }, [paymentBookings]);

  const handleSelectCash = async (bookingId) => {
    try {
      setActionLoadingId(bookingId);

      await axios.patch(
        `${API_BASE}/bookings/${bookingId}/payment-method`,
        { paymentMethod: "cash" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      await fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handlePayNow = async (bookingId) => {
    try {
      setActionLoadingId(bookingId);

      await axios.patch(
        `${API_BASE}/bookings/${bookingId}/payment-method`,
        { paymentMethod: "online" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const res = await axios.post(
        `${API_BASE}/payments/khalti/initiate`,
        { bookingId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const paymentUrl = res.data?.paymentUrl;
      if (!paymentUrl) {
        alert("Payment URL not received");
        setActionLoadingId(null);
        return;
      }

      window.location.href = paymentUrl;
    } catch (err) {
      alert(err.response?.data?.message || err.message);
      setActionLoadingId(null);
    }
  };

  const downloadInvoicePdf = async (bookingId) => {
    try {
      setActionLoadingId(bookingId);

      const res = await axios.get(
        `${API_BASE}/invoices/bookings/${bookingId}/pdf`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-booking-${bookingId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          Loading payments...
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-rose-700">
          {pageError}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Payments</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your booking payments and download invoices
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
        <StatCard label="Total Bookings" value={stats.total} />
        <StatCard label="Paid" value={stats.paid} />
        <StatCard label="Pending / Unpaid" value={stats.unpaid} />
        <StatCard
          label="Total Spent"
          value={`NPR ${stats.totalSpent.toLocaleString()}`}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-800">Payment History</h2>
          <p className="text-sm text-slate-500">
            Showing {startItem}-{endItem} of {paymentBookings.length}
          </p>
        </div>

        {paymentBookings.length === 0 ? (
          <div className="p-8 text-slate-500 text-center">
            No payment records found yet.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-245">
                <thead>
                  <tr className="text-left border-b border-slate-200 bg-slate-50">
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Booking
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Vehicle
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Dates
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Method
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Payment Status
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Booking Status
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedBookings.map((booking) => {
                    const paymentStatus = String(
                      booking.paymentStatus || "",
                    ).toLowerCase();
                    const bookingStatus = String(
                      booking.status || "",
                    ).toLowerCase();
                    const paymentMethod = String(
                      booking.paymentMethod || "",
                    ).toLowerCase();

                    const isPaid = paymentStatus === "paid";
                    const isAccepted = bookingStatus === "accepted";
                    const canPayOnline =
                      isAccepted &&
                      !isPaid &&
                      (paymentMethod === "online" ||
                        paymentStatus === "initiated" ||
                        paymentMethod === "");
                    const canChooseCash = isAccepted && !isPaid;

                    return (
                      <tr
                        key={booking.id}
                        className="border-b border-slate-100 last:border-b-0"
                      >
                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          #{booking.id}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-700">
                          {booking.vehicle?.title ||
                            `${booking.vehicle?.brand || ""} ${
                              booking.vehicle?.model || ""
                            }`.trim() ||
                            "Vehicle"}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatDate(booking.startDate)} -{" "}
                          {formatDate(booking.endDate)}
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          NPR {Number(booking.grandTotal || 0).toLocaleString()}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600 capitalize">
                          {prettyText(booking.paymentMethod)}
                        </td>

                        <td className="px-6 py-4">
                          <StatusPill type="payment" value={paymentStatus} />
                        </td>

                        <td className="px-6 py-4">
                          <StatusPill type="booking" value={bookingStatus} />
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => nav(`/bookings/${booking.id}`)}
                              className="px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                              View
                            </button>

                            {canChooseCash && (
                              <button
                                onClick={() => handleSelectCash(booking.id)}
                                disabled={actionLoadingId === booking.id}
                                className="px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                              >
                                {actionLoadingId === booking.id
                                  ? "Please wait..."
                                  : "Cash"}
                              </button>
                            )}

                            {canPayOnline && (
                              <button
                                onClick={() => handlePayNow(booking.id)}
                                disabled={actionLoadingId === booking.id}
                                className="px-3 py-2 rounded-lg bg-orange-500 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-60"
                              >
                                {actionLoadingId === booking.id
                                  ? "Redirecting..."
                                  : "Pay Now"}
                              </button>
                            )}

                            {isPaid && (
                              <button
                                onClick={() => downloadInvoicePdf(booking.id)}
                                disabled={actionLoadingId === booking.id}
                                className="px-3 py-2 rounded-lg bg-[#1E3A5F] text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                              >
                                {actionLoadingId === booking.id
                                  ? "Downloading..."
                                  : "Invoice"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                Page {currentPage} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .slice(
                    Math.max(currentPage - 3, 0),
                    Math.min(Math.max(currentPage - 3, 0) + 5, totalPages),
                  )
                  .map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        currentPage === page
                          ? "bg-[#1E3A5F] text-white"
                          : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ label, value }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-2">{value}</p>
    </div>
  );
};

const StatusPill = ({ type, value }) => {
  const v = String(value || "").toLowerCase();

  let classes =
    "px-3 py-1 rounded-full text-xs font-semibold inline-block capitalize ";

  if (type === "payment") {
    if (v === "paid") classes += "bg-green-100 text-green-700";
    else if (v === "initiated") classes += "bg-blue-100 text-blue-700";
    else if (v === "failed") classes += "bg-rose-100 text-rose-700";
    else classes += "bg-yellow-100 text-yellow-700";
  } else {
    if (v === "completed") classes += "bg-green-100 text-green-700";
    else if (v === "accepted") classes += "bg-blue-100 text-blue-700";
    else if (v === "pending") classes += "bg-yellow-100 text-yellow-700";
    else if (v === "cancelled" || v === "rejected")
      classes += "bg-rose-100 text-rose-700";
    else classes += "bg-slate-100 text-slate-700";
  }

  return <span className={classes}>{prettyText(v)}</span>;
};

export default CustomerPayments;
