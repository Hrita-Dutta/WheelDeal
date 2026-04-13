import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { RefreshCcw, Search } from "lucide-react";
import FullPageLoading from "../../components/common/FullPageLoading";
import { showSuccess, showError } from "../../utils/toast";
import {
  OwnerPanelShell,
  OwnerSurface,
} from "../../components/common/OwnerPanelShell";

const API_BASE = "http://localhost:8080/api";
const TABS = ["All", "Pending", "Accepted", "Rejected", "Cancelled", "Completed"];

const OwnerBookings = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [query, setQuery] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const bookingsPerPage = 10;

  const fetchOwnerBookings = async (showToast = false) => {
    try {
      setLoading(true);
      setPageError("");

      if (!token) {
        const msg = "Please login again. Token missing.";
        setPageError(msg);
        if (showToast) showError(msg);
        return;
      }

      const res = await axios.get(`${API_BASE}/owner/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setBookings(res.data.bookings || []);

      if (showToast) {
        showSuccess("Bookings refreshed");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setPageError(msg);
      if (showToast) showError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOwnerBookings();
  }, [token]);

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();

    return bookings.filter((booking) => {
      const status = normalizeStatus(booking.status);
      const matchTab =
        activeTab === "All" ? true : status === normalizeStatus(activeTab);

      const customerName =
        `${booking.customer?.firstName || ""} ${booking.customer?.lastName || ""}`
          .trim()
          .toLowerCase();

      const vehicleTitle = (
        booking.vehicle?.title ||
        `${booking.vehicle?.brand || ""} ${booking.vehicle?.model || ""}`.trim() ||
        ""
      ).toLowerCase();

      const paymentMethod = String(booking.paymentMethod || "").toLowerCase();
      const paymentStatus = String(booking.paymentStatus || "").toLowerCase();

      const matchSearch = q
        ? [
            booking.id,
            customerName,
            vehicleTitle,
            paymentMethod,
            paymentStatus,
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(q))
        : true;

      return matchTab && matchSearch;
    });
  }, [bookings, activeTab, query]);

  const stats = useMemo(() => {
    const pending = bookings.filter(
      (booking) => normalizeStatus(booking.status) === "pending",
    ).length;
    const activeTrips = bookings.filter(
      (booking) => normalizeStatus(booking.status) === "accepted",
    ).length;
    const completed = bookings.filter(
      (booking) => normalizeStatus(booking.status) === "completed",
    ).length;
    const revenue = bookings
      .filter((booking) => String(booking.paymentStatus || "").toLowerCase() === "paid")
      .reduce((sum, booking) => sum + Number(booking.grandTotal || 0), 0);

    return { pending, activeTrips, completed, revenue };
  }, [bookings]);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, activeTab]);

  const totalPages = Math.ceil(filteredBookings.length / bookingsPerPage) || 1;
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
        prev.map((booking) =>
          booking.id === updated.id ? { ...booking, ...updated } : booking,
        ),
      );
      showSuccess(`Booking ${status} successfully`);
    } catch (err) {
      showError(err.response?.data?.message || err.message);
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
        prev.map((booking) =>
          booking.id === updated.id ? { ...booking, ...updated } : booking,
        ),
      );
      showSuccess("Cash payment confirmed");
    } catch (err) {
      showError(err.response?.data?.message || err.message);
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
        prev.map((booking) =>
          booking.id === updated.id ? { ...booking, ...updated } : booking,
        ),
      );
      showSuccess("Trip completed successfully");
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOwnerBookings(true);
  };

  if (loading && !refreshing) {
    return <FullPageLoading text="Loading booking requests..." />;
  }

  return (
    <OwnerPanelShell
      title="Owner Bookings"
      description="Review requests, follow payment progress, and close completed trips from one clear queue."
      eyebrow="Owner Operations"
      stats={[
        { label: "Pending Requests", value: stats.pending },
        { label: "Active Trips", value: stats.activeTrips },
        { label: "Completed", value: stats.completed },
        { label: "Revenue", value: `NPR ${stats.revenue.toLocaleString()}` },
      ]}
      actions={
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-60"
        >
          <RefreshCcw size={16} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      }
    >
      {pageError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700 shadow-sm">
          {pageError}
        </div>
      )}

      <OwnerSurface
        title="Search and Filter"
        description="Find bookings by customer, vehicle, payment method, or booking id."
      >
        <div className="space-y-4 p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="relative w-full lg:max-w-xl">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by booking id, customer, vehicle, or payment..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-[#FF6D3A] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
              <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                {filteredBookings.length} match
                {filteredBookings.length === 1 ? "" : "es"}
              </span>
              <span className="rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                {activeTab} view
              </span>
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="rounded-full border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Clear Search
                </button>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  activeTab === tab
                    ? "bg-[#1E3A5F] text-white shadow-sm"
                    : "bg-transparent text-slate-600 hover:bg-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </OwnerSurface>

      <OwnerSurface
        title="Booking Queue"
        description="Approve new requests, confirm cash payments, and close returned trips."
        actions={
          <span className="text-sm font-medium text-slate-500">
            Showing {filteredBookings.length} booking(s)
          </span>
        }
      >
        <div className="hidden overflow-x-auto xl:block">
          <table className="w-full min-w-[1080px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left">
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Booking ID
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Status
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Customer
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Vehicle
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Dates
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Payment
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Total
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {paginatedBookings.map((booking) => {
                const customerName = booking.customer
                  ? `${booking.customer.firstName} ${booking.customer.lastName}`
                  : "Customer";

                const vehicleTitle =
                  booking.vehicle?.title ||
                  `${booking.vehicle?.brand || ""} ${booking.vehicle?.model || ""}`.trim() ||
                  "Vehicle";

                return (
                  <tr
                    key={booking.id}
                    className="border-b border-slate-100 align-top last:border-b-0"
                  >
                    <td className="px-6 py-5 text-sm font-bold text-slate-800">
                      #{booking.id}
                    </td>
                    <td className="px-6 py-5">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="px-6 py-5 text-sm text-slate-700">
                      <div className="font-semibold text-slate-800">
                        {customerName}
                      </div>
                      <div className="mt-1 text-slate-500">
                        {booking.customer?.email || booking.customer?.phone || "—"}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm text-slate-700">
                      <div className="font-semibold text-slate-800">
                        {vehicleTitle}
                      </div>
                      <div className="mt-1 text-slate-500">
                        {booking.vehicle?.plateNumber || booking.vehicle?.city || "—"}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm text-slate-700">
                      {formatDateRange(booking.startDate, booking.endDate)}
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-2">
                        <PaymentBadge value={booking.paymentMethod || "not_selected"} />
                        <PaymentBadge value={booking.paymentStatus || "unpaid"} status />
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm font-semibold text-emerald-700">
                      NPR {Number(booking.grandTotal || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-5">
                      <ActionCell
                        booking={booking}
                        isActing={actionLoadingId === booking.id}
                        updateStatus={updateStatus}
                        handleConfirmCashReceived={handleConfirmCashReceived}
                        handleCompleteTrip={handleCompleteTrip}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid gap-4 p-6 xl:hidden">
          {paginatedBookings.map((booking) => {
            const customerName = booking.customer
              ? `${booking.customer.firstName} ${booking.customer.lastName}`
              : "Customer";
            const vehicleTitle =
              booking.vehicle?.title ||
              `${booking.vehicle?.brand || ""} ${booking.vehicle?.model || ""}`.trim() ||
              "Vehicle";

            return (
              <div
                key={booking.id}
                className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-800">
                      Booking #{booking.id}
                    </div>
                    <div className="mt-1 text-sm text-slate-600">
                      {customerName}
                    </div>
                    <div className="text-sm text-slate-500">{vehicleTitle}</div>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <MiniInfo
                    label="Dates"
                    value={formatDateRange(booking.startDate, booking.endDate)}
                  />
                  <MiniInfo
                    label="Total"
                    value={`NPR ${Number(booking.grandTotal || 0).toLocaleString()}`}
                  />
                  <MiniInfo
                    label="Payment Method"
                    value={prettyText(booking.paymentMethod || "not_selected")}
                  />
                  <MiniInfo
                    label="Payment Status"
                    value={prettyText(booking.paymentStatus || "unpaid")}
                  />
                </div>

                <div className="mt-4">
                  <ActionCell
                    booking={booking}
                    isActing={actionLoadingId === booking.id}
                    updateStatus={updateStatus}
                    handleConfirmCashReceived={handleConfirmCashReceived}
                    handleCompleteTrip={handleCompleteTrip}
                    mobile
                  />
                </div>
              </div>
            );
          })}
        </div>

        {!loading && filteredBookings.length === 0 && (
          <div className="px-6 pb-8 text-center text-slate-500">
            No booking requests found for the current search.
          </div>
        )}

        {filteredBookings.length > 0 && (
          <div className="border-t border-slate-200 px-6 py-5">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </OwnerSurface>
    </OwnerPanelShell>
  );
};

function ActionCell({
  booking,
  isActing,
  updateStatus,
  handleConfirmCashReceived,
  handleCompleteTrip,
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
    <div className={mobile ? "space-y-2" : "space-y-2"}>
      <div className="flex flex-wrap gap-2">
        {showApproveReject && (
          <>
            <button
              type="button"
              disabled={isActing}
              onClick={() => updateStatus(booking.id, "accepted")}
              className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {isActing ? "..." : "Approve"}
            </button>
            <button
              type="button"
              disabled={isActing}
              onClick={() => updateStatus(booking.id, "rejected")}
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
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
            className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 disabled:opacity-60"
          >
            {isActing ? "..." : "Confirm Cash"}
          </button>
        )}

        {showCompleteTrip && (
          <button
            type="button"
            disabled={isActing}
            onClick={() => handleCompleteTrip(booking.id)}
            className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-60"
          >
            {isActing ? "..." : "Complete Trip"}
          </button>
        )}

        {waitingCustomerPayment && (
          <span className="inline-flex items-center rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
            Waiting for Payment
          </span>
        )}

        {showNoActions && (
          <span className="inline-flex items-center rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">
            No pending action
          </span>
        )}
      </div>

      {showConfirmCash && (
        <div className="text-xs text-slate-500">
          Confirm once the customer pays you offline.
        </div>
      )}

      {showCompleteTrip && (
        <div className="text-xs text-slate-500">
          Mark the trip complete after the vehicle is returned.
        </div>
      )}
    </div>
  );
}

function Pagination({ currentPage, totalPages, onPageChange }) {
  const pages = [];
  for (let page = 1; page <= totalPages; page += 1) {
    pages.push(page);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
        disabled={currentPage === 1}
        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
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
        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
      >
        Next
      </button>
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

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badgeClass(
        status,
      )}`}
    >
      {prettyText(normalizeStatus(status))}
    </span>
  );
}

function PaymentBadge({ value, status = false }) {
  const classes = status ? paymentBadgeClass(value) : "bg-slate-100 text-slate-700";
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${classes}`}>
      {prettyText(value)}
    </span>
  );
}

const normalizeStatus = (value) => {
  const status = String(value || "").toLowerCase();
  return status === "canceled" ? "cancelled" : status;
};

const prettyText = (value) => {
  const s = String(value || "").trim();
  if (!s) return "—";
  const normalized = s.replace(/_/g, " ").toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const badgeClass = (status) => {
  const value = normalizeStatus(status);
  if (value === "accepted") return "bg-emerald-100 text-emerald-700";
  if (value === "pending") return "bg-amber-100 text-amber-700";
  if (value === "rejected") return "bg-rose-100 text-rose-700";
  if (value === "cancelled") return "bg-slate-100 text-slate-600";
  if (value === "completed") return "bg-blue-100 text-blue-700";
  return "bg-slate-100 text-slate-700";
};

const paymentBadgeClass = (status) => {
  const value = String(status || "").toLowerCase();
  if (value === "paid") return "bg-emerald-100 text-emerald-700";
  if (value === "initiated") return "bg-amber-100 text-amber-700";
  if (value === "failed") return "bg-rose-100 text-rose-700";
  if (value === "refunded") return "bg-violet-100 text-violet-700";
  return "bg-slate-100 text-slate-600";
};

const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return "—";
  return `${new Date(startDate).toLocaleDateString()} - ${new Date(
    endDate,
  ).toLocaleDateString()}`;
};

export default OwnerBookings;
