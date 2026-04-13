import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  LineChart,
  Line,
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
import { BadgeDollarSign, CarFront, ShieldCheck, Users, UserRoundCheck } from "lucide-react";

const API_BASE = "http://localhost:8080/api";

const formatMoney = (value) => `NPR ${Number(value || 0).toLocaleString()}`;
const formatPercent = (value) => `${Number(value || 0).toFixed(1)}%`;

const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return "—";
  return `${new Date(startDate).toLocaleDateString()} - ${new Date(
    endDate,
  ).toLocaleDateString()}`;
};

const AdminDashboard = () => {
  const nav = useNavigate();
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const userFromRedux = useSelector((state) => state.auth.user);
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
      acceptedBookings: 0,
      cancelledBookings: 0,
      rejectedBookings: 0,
      paidBookings: 0,
      refundedBookings: 0,
      totalRevenue: 0,
      refundedAmount: 0,
      netRevenue: 0,
      cancellationRate: 0,
    },
    recentUsers: [],
    recentBookings: [],
    bookingTrend: [],
    revenueTrend: [],
    vehicleApprovalData: [],
    bookingStatusData: [],
    paymentMethodData: [],
    topVehicles: [],
    cityDemand: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!token) {
        setError("Token missing. Please login again.");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const res = await axios.get(`${API_BASE}/admin/dashboard`, {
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

    fetchDashboard();
  }, [token]);

  const stats = dashboard.stats || {};

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers || 0,
      icon: Users,
    },
    {
      label: "Total Vehicles",
      value: stats.totalVehicles || 0,
      icon: CarFront,
    },
    {
      label: "Total Bookings",
      value: stats.totalBookings || 0,
      icon: UserRoundCheck,
    },
    {
      label: "Net Revenue",
      value: formatMoney(stats.netRevenue || 0),
      icon: BadgeDollarSign,
    },
  ];

  const approvalSummaryDetail = useMemo(() => {
    return `${stats.approvedVehicles || 0} approved · ${stats.rejectedVehicles || 0} rejected`;
  }, [stats]);

  const revenueHealthDetail = useMemo(() => {
    return `${formatMoney(stats.totalRevenue || 0)} paid · ${formatMoney(stats.refundedAmount || 0)} refunded`;
  }, [stats]);

  const visibleRecentUsers = useMemo(() => {
    return (dashboard.recentUsers || []).filter(
      (user) => String(user.role || "").toLowerCase() !== "admin",
    );
  }, [dashboard.recentUsers]);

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
        return "bg-slate-100 text-slate-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  if (loading) {
    return (
      <div className="flex-1 min-h-screen bg-gray-50 p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 min-h-screen bg-gray-50 p-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen bg-[#f3f5f7] p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[28px] bg-[linear-gradient(135deg,#1E3A5F_0%,#355b86_100%)] p-6 text-white shadow-sm md:p-7">
          <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">
                Admin Dashboard
              </p>
              <h1 className="mt-3 text-3xl font-bold text-white">
                {`Welcome${userFromRedux?.firstName ? `, ${userFromRedux.firstName}` : ""}`}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
                Monitor platform users, approval queues, bookings, and overall
                platform activity from one place.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => nav("/admin/users")}
                  className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100"
                >
                  Manage Users
                </button>
                <button
                  type="button"
                  onClick={() => nav("/admin/vehicles")}
                  className="rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Review Vehicles
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <InfoCard
                hero
                label="Approval Queue"
                value={`${stats.pendingVehicles || 0} pending`}
                detail={approvalSummaryDetail}
              />
              <InfoCard
                hero
                label="Revenue Summary"
                value={formatMoney(stats.netRevenue || 0)}
                detail={revenueHealthDetail}
              />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-800">
                Revenue Trend
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Paid revenue across recent months
              </p>
            </div>

            <div className="h-80 rounded-2xl bg-slate-50 p-3">
              {dashboard.revenueTrend?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboard.revenueTrend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" fontSize={12} tickLine={false} />
                    <YAxis fontSize={12} tickLine={false} />
                    <Tooltip
                      formatter={(value) => [formatMoney(value), "Revenue"]}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="#FF6D3A"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No revenue trend data available
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-800">
                Payment Mix
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Payment choices across all bookings
              </p>
            </div>

            <div className="h-80 rounded-2xl bg-slate-50 p-3">
              {dashboard.paymentMethodData?.some((item) => item.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboard.paymentMethodData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={95}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {dashboard.paymentMethodData.map((entry, index) => {
                        const colors = ["#1E3A5F", "#FF6D3A", "#cbd5e1"];
                        return (
                          <Cell
                            key={entry.name || index}
                            fill={colors[index % colors.length]}
                          />
                        );
                      })}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No payment mix data available
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-800">
                Booking Status Distribution
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                A clearer view of booking outcomes and platform flow
              </p>
            </div>

            <div className="h-80 rounded-2xl bg-slate-50 p-3">
              {dashboard.bookingStatusData?.some((item) => item.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboard.bookingStatusData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" fontSize={12} tickLine={false} />
                    <YAxis allowDecimals={false} fontSize={12} tickLine={false} />
                    <Tooltip formatter={(value) => [value, "Bookings"]} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {dashboard.bookingStatusData.map((entry, index) => {
                        const colorMap = {
                          Pending: "#f59e0b",
                          Accepted: "#3b82f6",
                          Completed: "#22c55e",
                          Cancelled: "#64748b",
                          Rejected: "#ef4444",
                        };

                        return (
                          <Cell
                            key={entry.name || index}
                            fill={colorMap[entry.name] || "#1E3A5F"}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No booking status data available
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-800">
                Report Highlights
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Quick insights from your current platform data
              </p>
            </div>

            <div className="space-y-4">
              <InfoCard
                label="Paid Bookings"
                value={stats.paidBookings || 0}
                detail={`${stats.refundedBookings || 0} refunded after payment`}
              />
              <InfoCard
                label="Accepted vs Pending"
                value={`${stats.acceptedBookings || 0} / ${stats.pendingBookings || 0}`}
                detail="Accepted bookings compared with requests still waiting"
              />
              <InfoCard
                label="Cancellation Rate"
                value={formatPercent(stats.cancellationRate || 0)}
                detail={`${stats.cancelledBookings || 0} bookings cancelled so far`}
              />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <div className="px-6 py-5 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-800">Top Vehicles</h2>
              <p className="mt-1 text-sm text-slate-500">
                Most-booked vehicles with revenue and trip outcomes
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Vehicle
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Bookings
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Completed
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Cancelled
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Revenue
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.topVehicles?.length > 0 ? (
                    dashboard.topVehicles.map((vehicle) => (
                      <tr
                        key={vehicle.vehicleId}
                        className="border-b border-slate-100 last:border-b-0"
                      >
                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          {vehicle.title}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {vehicle.bookings}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {vehicle.completedTrips}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {vehicle.cancelledTrips}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          {formatMoney(vehicle.revenue)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                        No vehicle performance data available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <div className="px-6 py-5 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-800">
                Demand by City
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Booking demand and paid revenue across pickup cities
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      City
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Bookings
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Revenue
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.cityDemand?.length > 0 ? (
                    dashboard.cityDemand.map((city) => (
                      <tr
                        key={city.city}
                        className="border-b border-slate-100 last:border-b-0"
                      >
                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          {city.city}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {city.bookings}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          {formatMoney(city.revenue)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-slate-500">
                        No city demand data available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="px-6 py-5 border-b border-slate-200">
            <h2 className="text-xl font-bold text-slate-800">Recent Users</h2>
            <p className="mt-1 text-sm text-slate-500">
              Newest users and their current account state
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left">
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Name
                  </th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Email
                  </th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Role
                  </th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleRecentUsers.length > 0 ? (
                  visibleRecentUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        {user.firstName} {user.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {user.email}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleStyle(
                            user.role,
                          )}`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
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
                    <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col items-start justify-between gap-3 border-b border-slate-200 px-6 py-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Recent Bookings
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest booking activity across the platform
              </p>
            </div>

          </div>

          {dashboard.recentBookings?.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No recent bookings found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Booking
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Vehicle
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Customer
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Dates
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard.recentBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        #{booking.id}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {booking.vehicle?.title || "Vehicle"}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {booking.customer?.firstName} {booking.customer?.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatDateRange(booking.startDate, booking.endDate)}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        {formatMoney(booking.grandTotal)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getBookingStatusStyle(
                            booking.status,
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon }) => {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{value}</p>
        </div>
        <div className="rounded-2xl bg-slate-100 p-3 text-[#1E3A5F]">
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
};

const InfoCard = ({ label, value, detail, hero = false }) => {
  return (
    <div
      className={
        hero
          ? "rounded-[24px] border border-white/10 bg-white/10 p-5 backdrop-blur-sm"
          : "rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm"
      }
    >
      <p
        className={`text-xs font-semibold uppercase tracking-[0.18em] ${hero ? "text-slate-300" : "text-slate-400"}`}
      >
        {label}
      </p>
      <p className={`mt-2 text-base font-bold ${hero ? "text-white" : "text-slate-900"}`}>
        {value}
      </p>
      <p className={`mt-1 text-sm ${hero ? "text-slate-200" : "text-slate-500"}`}>
        {detail}
      </p>
    </div>
  );
};

export default AdminDashboard;
