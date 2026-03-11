import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

const AdminVehicles = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchVehicles = async () => {
    if (!token) {
      setError("Token missing. Please login again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.get("http://localhost:8080/api/admin/vehicles", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setVehicles(res.data.vehicles || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleApprovalChange = async (vehicleId, approvalStatus) => {
    if (!token) {
      setError("Token missing. Please login again.");
      return;
    }

    try {
      setActionLoadingId(vehicleId);
      setError("");

      await axios.patch(
        `http://localhost:8080/api/admin/vehicles/${vehicleId}/approval`,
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
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const matchesStatus =
        statusFilter === "all" ? true : vehicle.approvalStatus === statusFilter;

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
  }, [vehicles, searchQuery, statusFilter]);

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
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Vehicle Approval
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review and manage owner vehicle listings
          </p>
        </div>

        <button
          onClick={fetchVehicles}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700"
        >
          Refresh
        </button>
      </div>

      {loading && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 mb-6 text-slate-600">
          Loading vehicles...
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 shadow-sm mb-6 text-rose-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by title, plate number, owner, city"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            All Vehicle Listings
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-275">
              <thead>
                <tr className="text-left border-b">
                  <th className="pb-4 text-sm font-medium text-slate-500">
                    Vehicle
                  </th>
                  <th className="pb-4 text-sm font-medium text-slate-500">
                    Owner
                  </th>
                  <th className="pb-4 text-sm font-medium text-slate-500">
                    Type
                  </th>
                  <th className="pb-4 text-sm font-medium text-slate-500">
                    Plate
                  </th>
                  <th className="pb-4 text-sm font-medium text-slate-500">
                    City
                  </th>
                  <th className="pb-4 text-sm font-medium text-slate-500">
                    Rate
                  </th>
                  <th className="pb-4 text-sm font-medium text-slate-500">
                    Approval
                  </th>
                  <th className="pb-4 text-sm font-medium text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredVehicles.length > 0 ? (
                  filteredVehicles.map((vehicle) => (
                    <tr key={vehicle.id} className="border-b last:border-b-0">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              vehicle.imageUrl ||
                              "https://via.placeholder.com/80x60?text=Vehicle"
                            }
                            alt={vehicle.title}
                            className="w-16 h-12 rounded-lg object-cover border border-slate-200"
                          />
                          <div>
                            <div className="font-medium text-slate-700">
                              {vehicle.title}
                            </div>
                            <div className="text-sm text-slate-500">
                              {vehicle.brand} {vehicle.model} • {vehicle.year}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 text-sm text-slate-600">
                        <div className="font-medium text-slate-700">
                          {vehicle.owner?.firstName} {vehicle.owner?.lastName}
                        </div>
                        <div>{vehicle.owner?.email}</div>
                      </td>

                      <td className="py-4 text-sm text-slate-600 capitalize">
                        {vehicle.vehicleType}
                      </td>

                      <td className="py-4 text-sm text-slate-600">
                        {vehicle.plateNumber}
                      </td>

                      <td className="py-4 text-sm text-slate-600">
                        {vehicle.city}
                      </td>

                      <td className="py-4 text-sm font-semibold text-emerald-600">
                        Rs. {Number(vehicle.dailyRate || 0).toLocaleString()}
                        /day
                      </td>

                      <td className="py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${approvalStatusClass(
                            vehicle.approvalStatus,
                          )}`}
                        >
                          {vehicle.approvalStatus}
                        </span>
                      </td>

                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleApprovalChange(vehicle.id, "approved")
                            }
                            disabled={actionLoadingId === vehicle.id}
                            className="px-3 py-1.5 rounded-lg bg-green-100 text-green-700 text-xs font-semibold hover:bg-green-200 disabled:opacity-60"
                          >
                            Approve
                          </button>

                          <button
                            onClick={() =>
                              handleApprovalChange(vehicle.id, "rejected")
                            }
                            disabled={actionLoadingId === vehicle.id}
                            className="px-3 py-1.5 rounded-lg bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200 disabled:opacity-60"
                          >
                            Reject
                          </button>

                          <button
                            onClick={() =>
                              handleApprovalChange(vehicle.id, "pending")
                            }
                            disabled={actionLoadingId === vehicle.id}
                            className="px-3 py-1.5 rounded-lg bg-yellow-100 text-yellow-700 text-xs font-semibold hover:bg-yellow-200 disabled:opacity-60"
                          >
                            Pending
                          </button>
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
        </div>

        <div className="px-6 py-4 border-t text-sm text-slate-500">
          Showing {filteredVehicles.length} vehicle(s)
        </div>
      </div>
    </div>
  );
};

export default AdminVehicles;
