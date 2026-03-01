import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import FullPageLoading from "../../components/common/FullPageLoading";

const API_BASE = "http://localhost:8080/api";

const OwnerBookings = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  // data states
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  // ui states
  const [activeTab, setActiveTab] = useState("All"); // All | Pending | Accepted | Rejected | Cancelled
  const [query, setQuery] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const tabs = ["All", "Pending", "Accepted", "Rejected", "Cancelled"];

  const normalizeStatus = (status) => {
    const s = String(status || "").toLowerCase();
    // handle both "canceled" and "cancelled"
    if (s === "canceled") return "cancelled";
    return s;
  };

  const badgeClass = (status) => {
    const s = normalizeStatus(status);
    if (s === "accepted") return "bg-emerald-100 text-emerald-700";
    if (s === "pending") return "bg-amber-100 text-amber-700";
    if (s === "rejected") return "bg-rose-100 text-rose-700";
    if (s === "cancelled") return "bg-slate-100 text-slate-600";
    return "bg-slate-100 text-slate-700";
  };

  // fetch owner bookings
  useEffect(() => {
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

      const matchSearch = q
        ? String(b.id || "")
            .toLowerCase()
            .includes(q) ||
          customerName.includes(q) ||
          vehicleTitle.includes(q)
        : true;

      return matchTab && matchSearch;
    });
  }, [bookings, activeTab, query]);

  // approve/reject
  const updateStatus = async (bookingId, status) => {
    try {
      if (!token) {
        setPageError("Please login again. Token missing.");
        return;
      }

      setActionLoadingId(bookingId);

      const res = await axios.patch(
        `${API_BASE}/owner/bookings/${bookingId}`,
        { status }, // "accepted" | "rejected"
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const updated = res.data.booking;

      // update list in UI
      setBookings((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b)),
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
      <div className="mx-auto container px-4 py-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#1E3A5F]">
              Booking Requests
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage customer booking requests
            </p>
          </div>

          {/* Search */}
          <div className="w-full sm:w-80">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by booking id / customer / vehicle..."
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300"
            />
          </div>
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

        {/* Table */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 overflow-x-auto">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-[#1E3A5F]">
              {filteredBookings.length} request(s)
            </div>
          </div>

          <table className="w-full min-w-[980px]">
            <thead>
              <tr className="border-b text-left text-xs font-semibold text-slate-500">
                <th className="pb-3">ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Vehicle</th>
                <th className="pb-3">From</th>
                <th className="pb-3">To</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Total</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.map((b) => {
                const status = normalizeStatus(b.status);
                const canAction = status === "pending";
                const isActing = actionLoadingId === b.id;

                const customerName = b.customer
                  ? `${b.customer.firstName} ${b.customer.lastName}`
                  : "Customer";

                const vehicleTitle =
                  b.vehicle?.title ||
                  `${b.vehicle?.brand || ""} ${b.vehicle?.model || ""}`.trim() ||
                  "Vehicle";

                return (
                  <tr key={b.id} className="border-b last:border-0">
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
                        {status}
                      </span>
                    </td>
                    <td className="py-4 font-semibold text-emerald-600">
                      NPR {Number(b.totalPrice || 0).toLocaleString()}
                    </td>

                    <td className="py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          disabled={!canAction || isActing}
                          onClick={() => updateStatus(b.id, "accepted")}
                          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                            canAction
                              ? "bg-emerald-600 text-white hover:bg-emerald-700"
                              : "bg-slate-100 text-slate-400 cursor-not-allowed"
                          }`}
                        >
                          {isActing ? "..." : "Approve"}
                        </button>

                        <button
                          type="button"
                          disabled={!canAction || isActing}
                          onClick={() => updateStatus(b.id, "rejected")}
                          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                            canAction
                              ? "bg-rose-100 text-rose-700 hover:bg-rose-200"
                              : "bg-slate-100 text-slate-400 cursor-not-allowed"
                          }`}
                        >
                          {isActing ? "..." : "Reject"}
                        </button>
                      </div>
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
        </div>
      </div>
    </div>
  );
};

export default OwnerBookings;
