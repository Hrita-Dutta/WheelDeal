import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import FullPageLoading from "../../components/common/FullPageLoading";

const API_BASE = "http://localhost:8080/api";

const OwnerBookings = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [activeTab, setActiveTab] = useState("All");
  const [query, setQuery] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const bookingsPerPage = 10;

  const tabs = [
    "All",
    "Pending",
    "Accepted",
    "Rejected",
    "Cancelled",
    "Completed",
  ];

  const normalizeStatus = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "canceled") return "cancelled";
    return s;
  };

  const prettyText = (value) => {
    const s = String(value || "").trim();
    if (!s) return "—";
    const normalized = s.replace(/_/g, " ").toLowerCase();
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  };

  const badgeClass = (status) => {
    const s = normalizeStatus(status);
    if (s === "accepted") return "bg-emerald-100 text-emerald-700";
    if (s === "pending") return "bg-amber-100 text-amber-700";
    if (s === "rejected") return "bg-rose-100 text-rose-700";
    if (s === "cancelled") return "bg-slate-100 text-slate-600";
    if (s === "completed") return "bg-blue-100 text-blue-700";
    return "bg-slate-100 text-slate-700";
  };

  const paymentBadgeClass = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "paid") return "bg-emerald-100 text-emerald-700";
    if (s === "initiated") return "bg-amber-100 text-amber-700";
    if (s === "failed") return "bg-rose-100 text-rose-700";
    if (s === "refunded") return "bg-violet-100 text-violet-700";
    return "bg-slate-100 text-slate-600";
  };

  const fetchOwnerBookings = async () => {
    try {
      setLoading(true);
      setPageError("");

      if (!token) {
        setPageError("Please login again. Token missing.");
        return;
      }

      const res = await axios.get(`${API_BASE}/owner/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setBookings(res.data.bookings || []);
    } catch (err) {
      setPageError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwnerBookings();
  }, [token]);

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();

    return bookings.filter((b) => {
      const status = normalizeStatus(b.status);

      const matchTab =
        activeTab === "All" ? true : status === normalizeStatus(activeTab);

      const customerName =
        `${b.customer?.firstName || ""} ${b.customer?.lastName || ""}`
          .trim()
          .toLowerCase();

      const vehicleTitle = (
        b.vehicle?.title ||
        `${b.vehicle?.brand || ""} ${b.vehicle?.model || ""}`.trim() ||
        ""
      ).toLowerCase();

      const paymentMethod = String(b.paymentMethod || "").toLowerCase();
      const paymentStatus = String(b.paymentStatus || "").toLowerCase();

      const matchSearch = q
        ? String(b.id || "")
            .toLowerCase()
            .includes(q) ||
          customerName.includes(q) ||
          vehicleTitle.includes(q) ||
          paymentMethod.includes(q) ||
          paymentStatus.includes(q)
        : true;

      return matchTab && matchSearch;
    });
  }, [bookings, activeTab, query]);

  const stats = useMemo(() => {
    const pending = bookings.filter(
      (b) => normalizeStatus(b.status) === "pending",
    ).length;

    const accepted = bookings.filter(
      (b) => normalizeStatus(b.status) === "accepted",
    ).length;

    const completed = bookings.filter(
      (b) => normalizeStatus(b.status) === "completed",
    ).length;

    const revenue = bookings
      .filter((b) => String(b.paymentStatus || "").toLowerCase() === "paid")
      .reduce((sum, b) => sum + Number(b.grandTotal || 0), 0);

    return { pending, accepted, completed, revenue };
  }, [bookings]);

  // reset page when filter/search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [query, activeTab]);

  // pagination calculations
  const totalPages = Math.ceil(filteredBookings.length / bookingsPerPage);
  const indexOfLast = currentPage * bookingsPerPage;
  const indexOfFirst = indexOfLast - bookingsPerPage;
  const paginatedBookings = filteredBookings.slice(indexOfFirst, indexOfLast);

  const updateStatus = async (bookingId, status) => {
    try {
      setActionLoadingId(bookingId);

      const res = await axios.patch(
        `${API_BASE}/owner/bookings/${bookingId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const updated = res.data.booking;

      setBookings((prev) =>
        prev.map((b) => (b.id === updated.id ? { ...b, ...updated } : b)),
      );
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmCashReceived = async (bookingId) => {
    try {
      setActionLoadingId(bookingId);

      const res = await axios.patch(
        `${API_BASE}/bookings/${bookingId}/confirm-cash`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const updated = res.data.booking;

      setBookings((prev) =>
        prev.map((b) => (b.id === updated.id ? { ...b, ...updated } : b)),
      );
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCompleteTrip = async (bookingId) => {
    try {
      setActionLoadingId(bookingId);

      const res = await axios.patch(
        `${API_BASE}/bookings/${bookingId}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const updated = res.data.booking;

      setBookings((prev) =>
        prev.map((b) => (b.id === updated.id ? { ...b, ...updated } : b)),
      );
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) return <FullPageLoading text="Loading booking requests..." />;

  if (pageError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-xl w-full rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
          {pageError}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#1E3A5F]">
              Booking Requests
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage approvals, payments, and trip completion
            </p>
          </div>

          <div className="w-full lg:w-96">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by booking id / customer / vehicle / payment..."
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300"
            />
          </div>
        </div>

        {/* Summary cards */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Pending Requests" value={stats.pending} />
          <StatCard label="Accepted Trips" value={stats.accepted} />
          <StatCard label="Completed Trips" value={stats.completed} />
          <StatCard
            label="Revenue"
            value={`NPR ${stats.revenue.toLocaleString()}`}
          />
        </div>

        {/* Tabs */}
        <div className="mt-6 flex gap-6 border-b border-slate-200 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-semibold whitespace-nowrap transition ${
                activeTab === tab
                  ? "text-[#1E3A5F] border-b-2 border-[#1E3A5F]"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Desktop table */}
        <div className="mt-6 hidden lg:block rounded-2xl border border-slate-200 bg-white p-6 overflow-x-auto">
          <div className="mb-4 text-sm font-semibold text-[#1E3A5F]">
            {filteredBookings.length} request(s)
          </div>

          <table className="w-full min-w-[1100px]">
            <thead>
              <tr className="border-b text-left text-xs font-semibold text-slate-500">
                <th className="pb-3">ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Vehicle</th>
                <th className="pb-3">From</th>
                <th className="pb-3">To</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Payment Method</th>
                <th className="pb-3">Payment Status</th>
                <th className="pb-3">Total</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>

            <tbody>
              {paginatedBookings.map((b) => {
                const status = normalizeStatus(b.status);
                const paymentMethod = String(
                  b.paymentMethod || "",
                ).toLowerCase();
                const paymentStatus = String(
                  b.paymentStatus || "",
                ).toLowerCase();
                const isActing = actionLoadingId === b.id;

                const customerName = b.customer
                  ? `${b.customer.firstName} ${b.customer.lastName}`
                  : "Customer";

                const vehicleTitle =
                  b.vehicle?.title ||
                  `${b.vehicle?.brand || ""} ${b.vehicle?.model || ""}`.trim() ||
                  "Vehicle";

                return (
                  <tr key={b.id} className="border-b last:border-0 align-top">
                    <td className="py-4 font-semibold text-slate-800">
                      #{b.id}
                    </td>
                    <td className="py-4 text-slate-700">{customerName}</td>
                    <td className="py-4 text-slate-700">{vehicleTitle}</td>
                    <td className="py-4 text-slate-700">{b.startDate}</td>
                    <td className="py-4 text-slate-700">{b.endDate}</td>

                    <td className="py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeClass(
                          b.status,
                        )}`}
                      >
                        {prettyText(status)}
                      </span>
                    </td>

                    <td className="py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                        {paymentMethod
                          ? prettyText(paymentMethod)
                          : "Not Selected"}
                      </span>
                    </td>

                    <td className="py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${paymentBadgeClass(
                          paymentStatus,
                        )}`}
                      >
                        {paymentStatus ? prettyText(paymentStatus) : "Unpaid"}
                      </span>
                    </td>

                    <td className="py-4 font-semibold text-emerald-600">
                      NPR {Number(b.grandTotal || 0).toLocaleString()}
                    </td>

                    <td className="py-4 text-right">
                      <ActionCell
                        booking={b}
                        isActing={isActing}
                        updateStatus={updateStatus}
                        handleConfirmCashReceived={handleConfirmCashReceived}
                        handleCompleteTrip={handleCompleteTrip}
                        normalizeStatus={normalizeStatus}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredBookings.length === 0 && (
            <div className="py-14 text-center text-slate-500">
              No booking requests found.
            </div>
          )}

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </div>

        {/* Mobile / tablet cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:hidden">
          {paginatedBookings.map((b) => {
            const status = normalizeStatus(b.status);
            const paymentMethod = String(b.paymentMethod || "").toLowerCase();
            const paymentStatus = String(b.paymentStatus || "").toLowerCase();

            const customerName = b.customer
              ? `${b.customer.firstName} ${b.customer.lastName}`
              : "Customer";

            const vehicleTitle =
              b.vehicle?.title ||
              `${b.vehicle?.brand || ""} ${b.vehicle?.model || ""}`.trim() ||
              "Vehicle";

            const isActing = actionLoadingId === b.id;

            return (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-800">
                      Booking #{b.id}
                    </div>
                    <div className="mt-1 text-sm text-slate-600">
                      {customerName}
                    </div>
                    <div className="text-sm text-slate-500">{vehicleTitle}</div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeClass(
                      b.status,
                    )}`}
                  >
                    {prettyText(status)}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <MiniInfo label="From" value={b.startDate} />
                  <MiniInfo label="To" value={b.endDate} />
                  <MiniInfo
                    label="Payment Method"
                    value={
                      paymentMethod ? prettyText(paymentMethod) : "Not Selected"
                    }
                  />
                  <MiniInfo
                    label="Payment Status"
                    value={paymentStatus ? prettyText(paymentStatus) : "Unpaid"}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="text-xs text-slate-500">Total</div>
                  <div className="font-semibold text-emerald-600">
                    NPR {Number(b.grandTotal || 0).toLocaleString()}
                  </div>
                </div>

                <div className="mt-4">
                  <ActionCell
                    booking={b}
                    isActing={isActing}
                    updateStatus={updateStatus}
                    handleConfirmCashReceived={handleConfirmCashReceived}
                    handleCompleteTrip={handleCompleteTrip}
                    normalizeStatus={normalizeStatus}
                    mobile
                  />
                </div>
              </div>
            );
          })}

          {filteredBookings.length === 0 && (
            <div className="py-14 text-center text-slate-500">
              No booking requests found.
            </div>
          )}

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              mobile
            />
          )}
        </div>
      </div>
    </div>
  );
};

function ActionCell({
  booking,
  isActing,
  updateStatus,
  handleConfirmCashReceived,
  handleCompleteTrip,
  normalizeStatus,
  mobile = false,
}) {
  const status = normalizeStatus(booking.status);
  const paymentMethod = String(booking.paymentMethod || "").toLowerCase();
  const paymentStatus = String(booking.paymentStatus || "").toLowerCase();

  const showApproveReject = status === "pending";
  const showConfirmCash =
    status === "accepted" &&
    paymentMethod === "cash" &&
    paymentStatus !== "paid";

  const showCompleteTrip = status === "accepted" && paymentStatus === "paid";

  const waitingCustomerPayment =
    status === "accepted" &&
    paymentMethod === "online" &&
    paymentStatus !== "paid";

  const showNoActions =
    status === "rejected" || status === "cancelled" || status === "completed";

  return (
    <div className={mobile ? "" : "inline-flex flex-col items-end"}>
      <div className={`flex flex-wrap gap-2 ${mobile ? "" : "justify-end"}`}>
        {showApproveReject && (
          <>
            <button
              type="button"
              disabled={isActing}
              onClick={() => updateStatus(booking.id, "accepted")}
              className="rounded-lg px-3 py-2 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
            >
              {isActing ? "..." : "Approve"}
            </button>

            <button
              type="button"
              disabled={isActing}
              onClick={() => updateStatus(booking.id, "rejected")}
              className="rounded-lg px-3 py-2 text-sm font-semibold bg-rose-100 text-rose-700 hover:bg-rose-200 transition"
            >
              {isActing ? "..." : "Reject"}
            </button>
          </>
        )}

        {showConfirmCash && (
          <button
            type="button"
            disabled={isActing}
            onClick={() => handleConfirmCashReceived(booking.id)}
            className="rounded-lg px-3 py-2 text-sm font-semibold bg-amber-100 text-amber-700 hover:bg-amber-200 transition"
          >
            {isActing ? "..." : "Confirm Cash"}
          </button>
        )}

        {showCompleteTrip && (
          <button
            type="button"
            disabled={isActing}
            onClick={() => handleCompleteTrip(booking.id)}
            className="rounded-lg px-3 py-2 text-sm font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200 transition"
          >
            {isActing ? "..." : "Complete Trip"}
          </button>
        )}

        {waitingCustomerPayment && (
          <span className="inline-flex items-center rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 border border-amber-200">
            Waiting for Customer Payment
          </span>
        )}

        {showNoActions && (
          <span className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">
            No pending action
          </span>
        )}
      </div>

      {showConfirmCash && (
        <div
          className={`mt-2 text-xs text-slate-500 ${mobile ? "" : "text-right"}`}
        >
          Confirm after receiving offline payment.
        </div>
      )}

      {showCompleteTrip && (
        <div
          className={`mt-2 text-xs text-slate-500 ${mobile ? "" : "text-right"}`}
        >
          Mark complete after vehicle return.
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="text-sm font-semibold text-slate-500">{label}</div>
      <div className="mt-2 text-2xl font-bold text-[#1E3A5F]">{value}</div>
    </div>
  );
}

function MiniInfo({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-slate-800">
        {value || "—"}
      </div>
    </div>
  );
}

function Pagination({ currentPage, totalPages, onPageChange, mobile = false }) {
  const pages = [];

  for (let i = 1; i <= totalPages; i += 1) {
    pages.push(i);
  }

  return (
    <div
      className={`mt-6 flex items-center ${mobile ? "justify-center" : "justify-between"} gap-3`}
    >
      <button
        type="button"
        onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
        disabled={currentPage === 1}
        className="px-4 py-2 text-sm font-semibold border border-slate-200 rounded-lg bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
      >
        Previous
      </button>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`min-w-9 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              currentPage === page
                ? "bg-[#1E3A5F] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
        disabled={currentPage === totalPages}
        className="px-4 py-2 text-sm font-semibold border border-slate-200 rounded-lg bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
      >
        Next
      </button>
    </div>
  );
}

export default OwnerBookings;
