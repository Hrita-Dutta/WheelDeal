import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const AdminDashboard = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [dashboard, setDashboard] = useState({
    stats: {
      totalUsers: 0,
      totalOwners: 0,
      totalCustomers: 0,
      totalAdmins: 0,
      totalVehicles: 0,
      pendingVehicles: 0,
      approvedVehicles: 0,
      rejectedVehicles: 0,
      totalBookings: 0,
      completedBookings: 0,
      pendingBookings: 0,
      totalRevenue: 0,
    },
    recentUsers: [],
    recentBookings: [],
    bookingTrend: [],
    vehicleApprovalData: [],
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

      const res = await axios.get("http://localhost:8080/api/admin/dashboard", {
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
      { label: "Total Users", value: s.totalUsers || 0 },
      { label: "Total Vehicles", value: s.totalVehicles || 0 },
      { label: "Total Bookings", value: s.totalBookings || 0 },
      {
        label: "Total Revenue",
        value: `Rs. ${Number(s.totalRevenue || 0).toLocaleString()}`,
      },
    ];
  }, [dashboard]);

  const userSummary = useMemo(() => {
    const s = dashboard.stats || {};
    return [
      { label: "Owners", value: s.totalOwners || 0, color: "text-blue-600" },
      {
        label: "Customers",
        value: s.totalCustomers || 0,
        color: "text-orange-600",
      },
      { label: "Admins", value: s.totalAdmins || 0, color: "text-violet-600" },
    ];
  }, [dashboard]);

  const vehicleSummary = useMemo(() => {
    const s = dashboard.stats || {};
    return [
      {
        label: "Pending Approval",
        value: s.pendingVehicles || 0,
        color: "text-yellow-600",
      },
      {
        label: "Approved",
        value: s.approvedVehicles || 0,
        color: "text-green-600",
      },
      {
        label: "Rejected",
        value: s.rejectedVehicles || 0,
        color: "text-red-600",
      },
    ];
  }, [dashboard]);

  const bookingSummary = useMemo(() => {
    const s = dashboard.stats || {};
    return [
      {
        label: "Completed",
        value: s.completedBookings || 0,
        color: "text-green-600",
      },
      {
        label: "Pending",
        value: s.pendingBookings || 0,
        color: "text-yellow-600",
      },
    ];
  }, [dashboard]);

  const getRoleStyle = (role) => {
    if (role === "owner") return "bg-blue-100 text-blue-700";
    if (role === "admin") return "bg-violet-100 text-violet-700";
    return "bg-orange-100 text-orange-700";
  };

  const getUserStatusStyle = (status) => {
    switch (String(status || "").toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "deactivated":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const getBookingStatusStyle = (status) => {
    switch (String(status || "").toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "accepted":
        return "bg-blue-100 text-blue-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "cancelled":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const PIE_COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Dashboard Overview
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Monitor users, vehicles, bookings, and platform activity
        </p>
      </div>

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

      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
          >
            <p className="text-sm text-slate-500 mb-2">{stat.label}</p>
            <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Summary Panels */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-5">
            User Summary
          </h2>
          <div className="space-y-4">
            {userSummary.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between border-b last:border-b-0 pb-3 last:pb-0"
              >
                <span className="text-sm text-slate-500">{item.label}</span>
                <span className={`text-lg font-bold ${item.color}`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-5">
            Vehicle Approval
          </h2>
          <div className="space-y-4">
            {vehicleSummary.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between border-b last:border-b-0 pb-3 last:pb-0"
              >
                <span className="text-sm text-slate-500">{item.label}</span>
                <span className={`text-lg font-bold ${item.color}`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-5">
            Booking Summary
          </h2>
          <div className="space-y-4">
            {bookingSummary.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between border-b last:border-b-0 pb-3 last:pb-0"
              >
                <span className="text-sm text-slate-500">{item.label}</span>
                <span className={`text-lg font-bold ${item.color}`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Graphs */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-800">
              Monthly Booking Trend
            </h2>
            <p className="text-sm text-slate-500">
              Booking growth over recent months
            </p>
          </div>

          <div className="h-[320px]">
            {dashboard.bookingTrend?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dashboard.bookingTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip formatter={(value) => [value, "Bookings"]} />
                  <Line
                    type="monotone"
                    dataKey="bookings"
                    stroke="#f97316"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No booking trend data available
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-800">
              Vehicle Approval Status
            </h2>
            <p className="text-sm text-slate-500">
              Approved, pending, and rejected vehicles
            </p>
          </div>

          <div className="h-[320px]">
            {dashboard.vehicleApprovalData?.some((item) => item.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dashboard.vehicleApprovalData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {dashboard.vehicleApprovalData.map((entry, index) => (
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
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No vehicle approval data available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Users + Recent Bookings */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Recent Users
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead>
                <tr className="text-left text-sm text-slate-500 border-b">
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentUsers?.length > 0 ? (
                  dashboard.recentUsers.map((user) => (
                    <tr key={user.id} className="border-b last:border-b-0">
                      <td className="py-4 font-medium text-slate-700">
                        {user.firstName} {user.lastName}
                      </td>
                      <td className="py-4 text-slate-600 text-sm">
                        {user.email}
                      </td>
                      <td className="py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleStyle(
                            user.role,
                          )}`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getUserStatusStyle(
                            user.status,
                          )}`}
                        >
                          {user.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-slate-500">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Recent Bookings
          </h2>

          <div className="space-y-4">
            {dashboard.recentBookings?.length > 0 ? (
              dashboard.recentBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="border border-slate-200 rounded-xl p-4"
                >
                  <div className="font-semibold text-slate-800">
                    {booking.vehicle?.title || "Vehicle"}
                  </div>
                  <div className="text-sm text-slate-500 mt-1">
                    {booking.customer?.firstName} {booking.customer?.lastName}
                  </div>
                  <div className="text-sm text-slate-500 mt-1">
                    {booking.startDate} - {booking.endDate}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-semibold text-emerald-600">
                      Rs. {Number(booking.grandTotal || 0).toLocaleString()}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getBookingStatusStyle(
                        booking.status,
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">
                No recent bookings found.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
