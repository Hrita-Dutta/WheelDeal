import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";

const OwnerVehicles = () => {
  const nav = useNavigate();

  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [selectedType, setSelectedType] = useState("All Types");

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Fetch vehicles from API
  const fetchVehicles = async () => {
    if (!token) {
      setError("Token missing. Please login again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.get("http://localhost:8080/api/owner/vehicles", {
        headers: { Authorization: `Bearer ${token}` },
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const statusStyle = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "available") return "bg-green-100 text-green-700";
    if (s === "unavailable") return "bg-gray-100 text-gray-700";
    if (s === "booked") return "bg-yellow-100 text-yellow-700";
    if (s === "maintenance") return "bg-red-100 text-red-700";
    return "bg-slate-100 text-slate-700";
  };

  // ✅ Map DB values into your UI fields
  const uiVehicles = useMemo(() => {
    return vehicles.map((v) => ({
      id: v.id,
      name: v.title || `${v.brand || ""} ${v.model || ""}`.trim(),
      type: (v.vehicleType || "").toUpperCase(), // car/suv/van/bike -> CAR/SUV...
      plate: v.plateNumber || "-",
      price: v.dailyRate
        ? `Rs. ${Number(v.dailyRate).toLocaleString()}/day`
        : "-",
      status: v.availabilityStatus || "available",
      // you don’t have bookings/rating yet -> placeholders
      bookings: v.bookingsCount ?? "-",
      rating: v.rating ?? "-",
    }));
  }, [vehicles]);

  // ✅ Filters
  const filteredVehicles = uiVehicles.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(v.plate).toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType =
      selectedType === "All Types" ? true : v.type === selectedType;

    // status dropdown values: Available/Unavailable/... (match ignoring case)
    const matchesStatus =
      selectedStatus === "All Status"
        ? true
        : String(v.status).toLowerCase() === selectedStatus.toLowerCase();

    return matchesSearch && matchesType && matchesStatus;
  });

  // ✅ Delete
  const handleDelete = async (id) => {
    if (!token) {
      alert("Token missing. Please login again.");
      return;
    }

    const ok = window.confirm("Are you sure you want to delete this vehicle?");
    if (!ok) return;

    try {
      await axios.delete(`http://localhost:8080/api/owner/vehicles/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // remove from UI instantly
      setVehicles((prev) => prev.filter((v) => v.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">My Vehicles</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your listed vehicles for rent
          </p>
        </div>

        <button
          onClick={() => nav("/owner/vehicles/add")}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
        >
          + Add Vehicle
        </button>
      </div>

      {/* Loading / Error */}
      {loading && (
        <div className="bg-white rounded-lg p-4 shadow-sm mb-6 text-gray-600">
          Loading vehicles...
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 shadow-sm mb-6 text-rose-700">
          {error}
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row items-center gap-4">
          <div className="flex-1 w-full">
            <input
              type="text"
              placeholder="Search by vehicle name or plate number"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 w-full lg:w-auto"
          >
            <option>All Types</option>
            <option>SUV</option>
            <option>CAR</option>
            <option>VAN</option>
            <option>BIKE</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 w-full lg:w-auto"
          >
            <option>All Status</option>
            <option>available</option>
            <option>unavailable</option>
          </select>
        </div>
      </div>

      {/* Vehicles Table */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Listed Vehicles
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-225">
              <thead>
                <tr className="text-left border-b">
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Vehicle
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Type
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Plate
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Price
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Status
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredVehicles.map((v) => (
                  <tr key={v.id} className="border-b last:border-b-0">
                    <td className="py-4 font-medium text-slate-700">
                      {v.name}
                    </td>
                    <td className="py-4 text-gray-600 text-sm">{v.type}</td>
                    <td className="py-4 text-gray-600 text-sm">{v.plate}</td>
                    <td className="py-4 font-semibold text-green-600">
                      {v.price}
                    </td>
                    <td className="py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyle(
                          v.status,
                        )}`}
                      >
                        {v.status}
                      </span>
                    </td>

                    <td className="py-4 flex gap-3">
                      <button
                        onClick={() => nav(`/owner/vehicles/edit/${v.id}`)}
                        className="text-sm font-semibold text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(v.id)}
                        className="text-sm font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!loading && filteredVehicles.length === 0 && (
              <div className="text-center py-10 text-gray-500">
                No vehicles found.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing {filteredVehicles.length} vehicles
          </p>
          <button
            onClick={fetchVehicles}
            className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-600"
          >
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
};

export default OwnerVehicles;
