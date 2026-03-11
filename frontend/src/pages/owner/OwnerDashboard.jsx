import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const OwnerDashboard = () => {
  const nav = useNavigate();
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [dashboard, setDashboard] = useState({
    stats: {
      totalVehicles: 0,
      availableVehicles: 0,
      unavailableVehicles: 0,
      totalBookings: 0,
      pendingBookings: 0,
      acceptedBookings: 0,
      activeBookings: 0,
      completedTrips: 0,
      cancelledBookings: 0,
      rejectedBookings: 0,
      totalRevenue: 0,
    },
    recentBookings: [],
    recentVehicles: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    if (!token) {
      setError("Token missing. Please login again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.get("http://localhost:8080/api/owner/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setDashboard(res.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = useMemo(() => {
    const s = dashboard.stats || {};
    return [
      { label: "My Vehicles", value: s.totalVehicles || 0 },
      { label: "Available Today", value: s.availableVehicles || 0 },
      { label: "Pending Requests", value: s.pendingBookings || 0 },
      { label: "Completed Trips", value: s.completedTrips || 0 },
      {
        label: "Total Revenue",
        value: `Rs. ${Number(s.totalRevenue || 0).toLocaleString()}`,
      },
    ];
  }, [dashboard]);

  const bookingRequests = useMemo(() => {
    return (dashboard.recentBookings || []).filter(
      (b) => b.status === "pending",
    );
  }, [dashboard]);

  const recentVehicles = useMemo(() => {
    return (dashboard.recentVehicles || []).map((v) => ({
      id: v.id,
      name: v.title,
      dailyRate: v.dailyRate,
      status: v.availabilityStatus,
      plateNumber: v.plateNumber,
      imageUrl: v.imageUrl,
    }));
  }, [dashboard]);

  const bookingAnalytics = useMemo(() => {
    const s = dashboard.stats || {};
    return [
      { name: "Completed", value: s.completedTrips || 0 },
      { name: "Cancelled", value: s.cancelledBookings || 0 },
      { name: "Rejected", value: s.rejectedBookings || 0 },
    ];
  }, [dashboard]);

  const vehicleAnalytics = useMemo(() => {
    const s = dashboard.stats || {};
    return [
      { name: "Available", value: s.availableVehicles || 0 },
      { name: "Unavailable", value: s.unavailableVehicles || 0 },
    ];
  }, [dashboard]);

  const quickActions = [
    {
      label: "+ Add New Vehicle",
      desc: "Create a new listing",
      color: "bg-orange-50 text-orange-700 border-orange-200",
      onClick: () => nav("/owner/vehicles/add"),
    },
    {
      label: "Manage Vehicles",
      desc: "Edit and update listings",
      color: "bg-slate-50 text-slate-700 border-slate-200",
      onClick: () => nav("/owner/vehicles"),
    },
    {
      label: "View Bookings",
      desc: "Check all booking requests",
      color: "bg-blue-50 text-blue-700 border-blue-200",
      onClick: () => nav("/owner/bookings"),
    },
  ];

  const statusPill = (status) => {
    switch (String(status || "").toLowerCase()) {
      case "accepted":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "completed":
        return "bg-blue-100 text-blue-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "cancelled":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const PIE_COLORS = ["#10B981", "#94A3B8"];
  const BAR_COLORS = ["#2563EB", "#F59E0B", "#EF4444"];

  return (
    <div className="flex-1 min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Owner Dashboard</h1>
        <p className="text-sm text-gray-500">
          Overview of your vehicles, bookings, and platform activity
        </p>
      </div>

      {/* Loading / Error */}
      {loading && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 mb-6 text-slate-600">
          Loading dashboard...
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 shadow-sm mb-6 text-rose-700">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200"
          >
            <p className="text-sm text-slate-500 mb-2">{stat.label}</p>
            <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Booking Requests + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              Pending Booking Requests
            </h2>
            <button
              onClick={() => nav("/owner/bookings")}
              className="text-sm font-semibold text-[#FF6D3A] hover:underline"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="text-left text-sm text-slate-500 border-b">
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Vehicle</th>
                  <th className="pb-3 font-medium">Dates</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookingRequests.length > 0 ? (
                  bookingRequests.map((b) => (
                    <tr key={b.id} className="border-b last:border-b-0">
                      <td className="py-4 font-medium text-slate-700">
                        {b.customer?.firstName} {b.customer?.lastName}
                      </td>
                      <td className="py-4 text-slate-600">
                        {b.vehicle?.title || "-"}
                      </td>
                      <td className="py-4 text-sm text-slate-500">
                        {b.startDate} - {b.endDate}
                      </td>
                      <td className="py-4 font-semibold text-emerald-600">
                        Rs. {Number(b.grandTotal || 0).toLocaleString()}
                      </td>
                      <td className="py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${statusPill(
                            b.status,
                          )}`}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-500">
                      No pending booking requests
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Quick Actions
          </h2>

          <div className="space-y-4">
            {quickActions.map((action, idx) => (
              <button
                key={idx}
                onClick={action.onClick}
                className={`w-full text-left p-4 rounded-xl border transition hover:shadow-sm ${action.color}`}
              >
                <div className="font-semibold text-sm">{action.label}</div>
                <div className="text-xs mt-1 opacity-80">{action.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              Booking Outcomes
            </h2>
            <span className="text-sm text-slate-400">
              Completed vs cancelled vs rejected
            </span>
          </div>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bookingAnalytics} barCategoryGap={30}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip formatter={(value) => [value, "Bookings"]} />
                <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                  {bookingAnalytics.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={BAR_COLORS[index % BAR_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              Vehicle Availability
            </h2>
          </div>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={vehicleAnalytics}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {vehicleAnalytics.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Vehicles */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-800">Recent Vehicles</h2>
          <button
            onClick={() => nav("/owner/vehicles")}
            className="text-sm font-semibold text-[#FF6D3A] hover:underline"
          >
            View All
          </button>
        </div>

        {recentVehicles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {recentVehicles.map((v) => (
              <div
                key={v.id}
                className="border border-slate-200 rounded-xl p-4 bg-slate-50"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={v.imageUrl || "https://via.placeholder.com/100x70"}
                    alt={v.name}
                    className="w-24 h-16 rounded-lg object-cover border border-slate-200"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800 truncate">
                      {v.name}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      {v.plateNumber}
                    </p>
                    <p className="text-sm font-semibold text-emerald-600 mt-2">
                      Rs. {Number(v.dailyRate || 0).toLocaleString()}/day
                    </p>
                    <p className="text-xs text-slate-500 capitalize mt-1">
                      {v.status}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No vehicles found</p>
        )}
      </div>
    </div>
  );
};

export default OwnerDashboard;
