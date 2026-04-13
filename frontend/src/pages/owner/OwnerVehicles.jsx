import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import { Plus, RefreshCcw, Search } from "lucide-react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import { showSuccess, showError } from "../../utils/toast";
import {
  OwnerPanelShell,
  OwnerSurface,
} from "../../components/common/OwnerPanelShell";
import DashboardPagination from "../../components/common/DashboardPagination";

const API_BASE = "http://localhost:8080/api";
const ITEMS_PER_PAGE = 10;

const OwnerVehicles = () => {
  const nav = useNavigate();
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [deleteLoadingId, setDeleteLoadingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchVehicles = async (showRefreshToast = false) => {
    if (!token) {
      const message = "Token missing. Please login again.";
      setError(message);
      if (showRefreshToast) showError(message);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.get(`${API_BASE}/owner/vehicles`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setVehicles(res.data.vehicles || []);

      if (showRefreshToast) {
        showSuccess("Vehicles refreshed successfully");
      }
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      setError(message);
      if (showRefreshToast) showError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const uiVehicles = useMemo(() => {
    return vehicles.map((vehicle) => ({
      id: vehicle.id,
      title:
        vehicle.title ||
        `${vehicle.brand || ""} ${vehicle.model || ""}`.trim() ||
        "Vehicle",
      subtitle: `${vehicle.brand || ""} ${vehicle.model || ""} ${vehicle.year || ""}`
        .trim()
        .replace(/\s+/g, " "),
      type: String(vehicle.vehicleType || "").toUpperCase() || "—",
      category: vehicle.category || "",
      plate: vehicle.plateNumber || "—",
      city: vehicle.city || "—",
      priceValue: Number(vehicle.dailyRate || 0),
      price: vehicle.dailyRate
        ? `NPR ${Number(vehicle.dailyRate).toLocaleString()}/day`
        : "—",
      status: vehicle.availabilityStatus || "available",
      bookings: vehicle.bookingsCount ?? 0,
      rating: vehicle.rating ?? null,
      driverOption: vehicle.driverOption || "",
    }));
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    return uiVehicles.filter((vehicle) => {
      const query = searchQuery.trim().toLowerCase();

      const matchesSearch = query
        ? [
            vehicle.title,
            vehicle.subtitle,
            vehicle.plate,
            vehicle.city,
            vehicle.category,
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query))
        : true;

      const matchesType =
        selectedType === "all" ? true : vehicle.type === selectedType;
      const matchesStatus =
        selectedStatus === "all"
          ? true
          : String(vehicle.status).toLowerCase() === selectedStatus;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [uiVehicles, searchQuery, selectedType, selectedStatus]);

  const summary = useMemo(() => {
    return {
      total: uiVehicles.length,
      available: uiVehicles.filter(
        (vehicle) => String(vehicle.status).toLowerCase() === "available",
      ).length,
      unavailable: uiVehicles.filter(
        (vehicle) => String(vehicle.status).toLowerCase() !== "available",
      ).length,
      dailyValue: uiVehicles.reduce(
        (sum, vehicle) => sum + Number(vehicle.priceValue || 0),
        0,
      ),
    };
  }, [uiVehicles]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredVehicles.length, searchQuery, selectedType, selectedStatus]);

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

  const handleDelete = async (id) => {
    if (!token) {
      showError("Token missing. Please login again.");
      return;
    }

    const ok = window.confirm("Are you sure you want to delete this vehicle?");
    if (!ok) return;

    try {
      setDeleteLoadingId(id);

      await axios.delete(`${API_BASE}/owner/vehicles/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setVehicles((prev) => prev.filter((vehicle) => vehicle.id !== id));
      showSuccess("Vehicle deleted successfully");
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setDeleteLoadingId(null);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchVehicles(true);
  };

  return (
    <OwnerPanelShell
      title="My Vehicles"
      description="Manage listing details, pricing, and availability for every vehicle in your fleet."
      eyebrow="Owner Vehicles"
      stats={[
        { label: "Total Listings", value: summary.total },
        { label: "Available", value: summary.available },
        { label: "Unavailable", value: summary.unavailable },
        {
          label: "Daily Value",
          value: `NPR ${summary.dailyValue.toLocaleString()}`,
        },
      ]}
      actions={
        <>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-60"
          >
            <RefreshCcw size={16} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
          <button
            type="button"
            onClick={() => nav("/owner/vehicles/add")}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100"
          >
            <Plus size={16} />
            Add Vehicle
          </button>
        </>
      }
    >
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700 shadow-sm">
          {error}
        </div>
      )}

      {loading && !refreshing && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-600 shadow-sm">
          Loading vehicles...
        </div>
      )}

      <OwnerSurface
        title="Search and Filter"
        description="Find vehicles by listing name, city, plate number, or category."
        className="p-6"
      >
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search by title, city, plate number, or category"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-4 text-slate-700 outline-none transition focus:border-[#FF6D3A] focus:bg-white"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#FF6D3A]"
          >
            <option value="all">All Types</option>
            <option value="SUV">SUV</option>
            <option value="CAR">Car</option>
            <option value="VAN">Van</option>
            <option value="BIKE">Bike</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#FF6D3A]"
          >
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
            <option value="booked">Booked</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </OwnerSurface>

      <OwnerSurface
        title="Listed Vehicles"
        description="A clean list view for managing listing details, pricing, and availability."
        actions={
          <span className="text-sm font-medium text-slate-500">
            Showing {filteredVehicles.length} vehicle(s)
          </span>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left">
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Vehicle
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Type
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Plate
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Location
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Rate
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Status
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {paginatedVehicles.map((vehicle) => (
                <tr
                  key={vehicle.id}
                  className="border-b border-slate-100 align-top last:border-b-0"
                >
                  <td className="px-6 py-5">
                    <div>
                      <div className="text-sm font-bold text-slate-800">
                        {vehicle.title}
                      </div>
                      <div className="mt-1 text-sm text-slate-500">
                        {vehicle.subtitle || "Listing details available"}
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-5">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {vehicle.type}
                      </span>
                      {vehicle.category ? (
                        <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                          {prettyText(vehicle.category)}
                        </span>
                      ) : null}
                    </div>
                  </td>

                  <td className="px-6 py-5 text-sm text-slate-700">
                    {vehicle.plate}
                  </td>

                  <td className="px-6 py-5 text-sm text-slate-700">
                    {vehicle.city}
                  </td>

                  <td className="px-6 py-5 text-sm font-semibold text-emerald-700">
                    {vehicle.price}
                  </td>

                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                        vehicle.status,
                      )}`}
                    >
                      {prettyText(vehicle.status)}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => nav(`/owner/vehicles/edit/${vehicle.id}`)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-50"
                        title="Edit vehicle"
                        aria-label="Edit vehicle"
                      >
                        <FiEdit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(vehicle.id)}
                        disabled={deleteLoadingId === vehicle.id}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-rose-200 text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                        title="Delete vehicle"
                        aria-label="Delete vehicle"
                      >
                        {deleteLoadingId === vehicle.id ? "..." : <FiTrash2 size={16} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && filteredVehicles.length === 0 && (
            <div className="p-10 text-center text-slate-500">
              No vehicles found for the current filters.
            </div>
          )}
        </div>
        <DashboardPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={filteredVehicles.length}
          pageSize={ITEMS_PER_PAGE}
          itemLabel="vehicles"
        />
      </OwnerSurface>
    </OwnerPanelShell>
  );
};

const prettyText = (value) => {
  const s = String(value || "").trim();
  if (!s) return "—";
  const normalized = s.replace(/_/g, " ").toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const statusStyle = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "available") return "bg-green-100 text-green-700";
  if (s === "booked") return "bg-amber-100 text-amber-700";
  if (s === "maintenance") return "bg-rose-100 text-rose-700";
  if (s === "unavailable") return "bg-slate-100 text-slate-700";
  return "bg-slate-100 text-slate-700";
};

export default OwnerVehicles;
