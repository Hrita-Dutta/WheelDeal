import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { CarFront, CircleCheck, CircleDashed, CircleX, Search } from "lucide-react";
import { showSuccess, showError } from "../../utils/toast";
import { AdminPanelShell, AdminSurface } from "../../components/common/AdminPanelShell";
import AdminSelect from "../../components/common/AdminSelect";
import DashboardPagination from "../../components/common/DashboardPagination";

const API_BASE = "http://localhost:8080/api";
const ITEMS_PER_PAGE = 10;

const AdminVehicles = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [actionType, setActionType] = useState("");
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchVehicles = async (showRefreshToast = false) => {
    if (!token) {
      const msg = "Token missing. Please login again.";
      setError(msg);
      if (showRefreshToast) showError(msg);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.get(`${API_BASE}/admin/vehicles`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setVehicles(res.data.vehicles || []);

      if (showRefreshToast) {
        showSuccess("Vehicles refreshed successfully");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setError(msg);
      if (showRefreshToast) showError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleApprovalChange = async (vehicleId, approvalStatus) => {
    if (!token) {
      const msg = "Token missing. Please login again.";
      setError(msg);
      showError(msg);
      return;
    }

    try {
      setActionLoadingId(vehicleId);
      setActionType(approvalStatus);
      setError("");

      await axios.patch(
        `${API_BASE}/admin/vehicles/${vehicleId}/approval`,
        { approvalStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setVehicles((prev) =>
        prev.map((vehicle) =>
          vehicle.id === vehicleId ? { ...vehicle, approvalStatus } : vehicle,
        ),
      );

      showSuccess(`Vehicle marked as ${approvalStatus}`);
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setError(msg);
      showError(msg);
    } finally {
      setActionLoadingId(null);
      setActionType("");
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchVehicles(true);
  };

  const filteredVehicles = useMemo(() => {
    const filtered = vehicles.filter((vehicle) => {
      const approvalStatus = String(vehicle.approvalStatus || "").toLowerCase();
      const matchesStatus =
        statusFilter === "all" ? true : approvalStatus === statusFilter;

      const query = searchQuery.trim().toLowerCase();

      const matchesSearch = query
        ? [
            vehicle.title,
            vehicle.brand,
            vehicle.model,
            vehicle.plateNumber,
            vehicle.city,
            vehicle.owner?.firstName,
            vehicle.owner?.lastName,
            vehicle.owner?.email,
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query))
        : true;

      return matchesStatus && matchesSearch;
    });

    const statusRank = {
      pending: 0,
      rejected: 1,
      approved: 2,
    };

    return filtered.sort((a, b) => {
      const aRank = statusRank[String(a.approvalStatus || "").toLowerCase()] ?? 99;
      const bRank = statusRank[String(b.approvalStatus || "").toLowerCase()] ?? 99;

      if (aRank !== bRank) return aRank - bRank;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [vehicles, searchQuery, statusFilter]);

  const summary = useMemo(() => {
    return {
      total: vehicles.length,
      pending: vehicles.filter((vehicle) => vehicle.approvalStatus === "pending")
        .length,
      approved: vehicles.filter(
        (vehicle) => vehicle.approvalStatus === "approved",
      ).length,
      rejected: vehicles.filter(
        (vehicle) => vehicle.approvalStatus === "rejected",
      ).length,
    };
  }, [vehicles]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredVehicles.length, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredVehicles.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedVehicles = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredVehicles.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredVehicles, currentPage]);

  const approvalStatusClass = (status) => {
    switch (String(status || "").toLowerCase()) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <AdminPanelShell
      title="Vehicle Approval"
      description="Review submitted listings, clear the pending queue, and keep marketplace quality aligned with WheelDeal standards."
      eyebrow="Admin Moderation"
      stats={[
        { label: "Total Listings", value: summary.total },
        { label: "Pending Review", value: summary.pending },
        { label: "Approved", value: summary.approved },
        { label: "Rejected", value: summary.rejected },
      ]}
      actions={
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100 disabled:opacity-60"
        >
          {refreshing ? "Refreshing..." : "Refresh Listings"}
        </button>
      }
    >

        {loading && !refreshing && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-600 shadow-sm">
            Loading vehicles...
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700 shadow-sm">
            {error}
          </div>
        )}

        <AdminSurface className="p-6">
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="relative flex-1">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search by title, plate number, owner, city"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-4 text-slate-700 outline-none focus:border-[#FF6D3A]"
              />
            </div>

            <div className="lg:w-56">
              <AdminSelect
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </AdminSelect>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-700">
              Pending first
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
              Moderation queue
            </span>
          </div>
        </AdminSurface>

        <AdminSurface className="overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Vehicle Moderation Queue
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Pending listings are shown first so approval work stays visible.
                </p>
              </div>
              <div className="text-sm text-slate-500">
                Showing {filteredVehicles.length} vehicle(s)
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-275">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="px-6 py-4 text-sm font-medium text-slate-500">
                    Vehicle
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500">
                    Owner
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500">
                    Type
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500">
                    Plate
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500">
                    City
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500">
                    Rate
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500">
                    Approval
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredVehicles.length > 0 ? (
                  paginatedVehicles.map((vehicle) => (
                    <tr key={vehicle.id} className="border-b last:border-b-0">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-slate-700">
                            {vehicle.title}
                          </div>
                          <div className="text-sm text-slate-500">
                            {vehicle.brand} {vehicle.model} • {vehicle.year}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        <div className="font-medium text-slate-700">
                          {vehicle.owner?.firstName} {vehicle.owner?.lastName}
                        </div>
                        <div>{vehicle.owner?.email}</div>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600 capitalize">
                        {vehicle.vehicleType}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {vehicle.plateNumber}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {vehicle.city}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-emerald-600">
                        Rs. {Number(vehicle.dailyRate || 0).toLocaleString()}
                        /day
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${approvalStatusClass(
                            vehicle.approvalStatus,
                          )}`}
                        >
                          {vehicle.approvalStatus}
                        </span>
                      </td>

                      <td className="px-6 py-4 align-top">
                        <div className="w-36">
                          <AdminSelect
                            value={String(vehicle.approvalStatus || "pending").toLowerCase()}
                            onChange={(e) =>
                              handleApprovalChange(vehicle.id, e.target.value)
                            }
                            disabled={actionLoadingId === vehicle.id}
                            className="px-3 py-2 pr-9 text-sm"
                          >
                            <option value="approved">
                              {actionLoadingId === vehicle.id &&
                              actionType === "approved"
                                ? "Approving..."
                                : "Approved"}
                            </option>
                            <option value="pending">
                              {actionLoadingId === vehicle.id &&
                              actionType === "pending"
                                ? "Updating..."
                                : "Pending"}
                            </option>
                            <option value="rejected">
                              {actionLoadingId === vehicle.id &&
                              actionType === "rejected"
                                ? "Rejecting..."
                                : "Rejected"}
                            </option>
                          </AdminSelect>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="8"
                      className="py-10 text-center text-slate-500"
                    >
                      No vehicles found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 px-6 py-4 text-sm text-slate-500">
            Showing {filteredVehicles.length} vehicle(s)
          </div>
          <DashboardPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredVehicles.length}
            pageSize={ITEMS_PER_PAGE}
            itemLabel="vehicles"
          />
        </AdminSurface>
    </AdminPanelShell>
  );
};

export default AdminVehicles;
