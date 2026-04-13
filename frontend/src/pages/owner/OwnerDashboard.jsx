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
} from "recharts";
import {
  ArrowRight,
  BadgeDollarSign,
  CalendarClock,
  CarFront,
  CircleAlert,
  ClipboardCheck,
  Plus,
} from "lucide-react";

const API_BASE = "http://localhost:8080/api";

const formatMoney = (value) => `NPR ${Number(value || 0).toLocaleString()}`;

const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return "—";
  return `${new Date(startDate).toLocaleDateString()} - ${new Date(
    endDate,
  ).toLocaleDateString()}`;
};

const OwnerDashboard = () => {
  const nav = useNavigate();
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const userFromRedux = useSelector((state) => state.auth.user);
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

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!token) {
        setError("Token missing. Please login again.");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const res = await axios.get(`${API_BASE}/owner/dashboard`, {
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

  const pendingRequests = useMemo(() => {
    return (dashboard.recentBookings || []).filter(
      (booking) => String(booking.status || "").toLowerCase() === "pending",
    );
  }, [dashboard.recentBookings]);

  const nextPendingRequest = pendingRequests[0];

  const recentVehicles = useMemo(() => {
    return (dashboard.recentVehicles || []).map((vehicle) => ({
      id: vehicle.id,
      name: vehicle.title,
      dailyRate: vehicle.dailyRate,
      status: vehicle.availabilityStatus,
      plateNumber: vehicle.plateNumber,
    }));
  }, [dashboard.recentVehicles]);

  const statCards = [
    {
      label: "My Vehicles",
      value: stats.totalVehicles || 0,
      icon: CarFront,
    },
    {
      label: "Available Vehicles",
      value: stats.availableVehicles || 0,
      icon: ClipboardCheck,
    },
    {
      label: "Pending Requests",
      value: stats.pendingBookings || 0,
      icon: CircleAlert,
    },
    {
      label: "Active Trips",
      value: stats.activeBookings || stats.acceptedBookings || 0,
      icon: CalendarClock,
    },
    {
      label: "Completed Trips",
      value: stats.completedTrips || 0,
      icon: ClipboardCheck,
    },
    {
      label: "Total Revenue",
      value: formatMoney(stats.totalRevenue || 0),
      icon: BadgeDollarSign,
    },
  ];

  const bookingOutcomeData = [
    { name: "Pending", value: stats.pendingBookings || 0 },
    { name: "Completed", value: stats.completedTrips || 0 },
    { name: "Cancelled", value: stats.cancelledBookings || 0 },
    { name: "Rejected", value: stats.rejectedBookings || 0 },
  ];

  const vehicleAvailabilityData = [
    { name: "Available", value: stats.availableVehicles || 0 },
    { name: "Unavailable", value: stats.unavailableVehicles || 0 },
  ];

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
                Owner Dashboard
              </p>
              <h1 className="mt-3 text-3xl font-bold text-white">
                {`Welcome${userFromRedux?.firstName ? `, ${userFromRedux.firstName}` : ""}`}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
                Track your vehicles, booking requests, and rental performance
                from one place.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => nav("/owner/vehicles/add")}
                  className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100"
                >
                  Add Vehicle
                </button>
                <button
                  type="button"
                  onClick={() => nav("/owner/bookings")}
                  className="rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Open Bookings
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <InfoCard
                hero
                label="Next Pending Request"
                value={
                  nextPendingRequest
                    ? `Booking #${nextPendingRequest.id}`
                    : "No request waiting"
                }
                detail={
                  nextPendingRequest
                    ? `${nextPendingRequest.customer?.firstName || "Customer"} ${nextPendingRequest.customer?.lastName || ""} · ${formatDateRange(nextPendingRequest.startDate, nextPendingRequest.endDate)}`
                    : "New customer booking requests will appear here"
                }
              />
              <InfoCard
                hero
                label="Revenue Snapshot"
                value={formatMoney(stats.totalRevenue || 0)}
                detail={`${stats.completedTrips || 0} completed trip${stats.completedTrips === 1 ? "" : "s"} so far`}
              />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-6">
          {statCards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_0.8fr]">
          <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col items-start justify-between gap-3 border-b border-slate-200 px-6 py-5 md:flex-row md:items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Pending Booking Requests
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Booking requests that still need your review
                </p>
              </div>

              <button
                onClick={() => nav("/owner/bookings")}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                View All
                <ArrowRight size={15} />
              </button>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                No pending booking requests.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left">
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
                        Amount
                      </th>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {pendingRequests.map((booking) => (
                      <tr
                        key={booking.id}
                        className="border-b border-slate-100 last:border-b-0"
                      >
                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          {booking.customer?.firstName} {booking.customer?.lastName}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {booking.vehicle?.title || "Vehicle"}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatDateRange(booking.startDate, booking.endDate)}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-emerald-700">
                          {formatMoney(booking.grandTotal)}
                        </td>
                        <td className="px-6 py-4">
                          <StatusPill value={booking.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-800">
                Quick Actions
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Common owner actions
              </p>
            </div>

            <div className="space-y-3">
              <ActionCard
                icon={Plus}
                title="Add New Vehicle"
                detail="Create another listing for your fleet."
                onClick={() => nav("/owner/vehicles/add")}
              />
              <ActionCard
                icon={CarFront}
                title="Manage Vehicles"
                detail="Edit availability, pricing, and details."
                onClick={() => nav("/owner/vehicles")}
              />
              <ActionCard
                icon={CalendarClock}
                title="View Bookings"
                detail="Check all booking activity and decisions."
                onClick={() => nav("/owner/bookings")}
              />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-800">
                Booking Outcomes
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Pending and final outcomes for bookings on your listings
              </p>
            </div>

            <div className="h-80 rounded-2xl bg-slate-50 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bookingOutcomeData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} />
                  <YAxis allowDecimals={false} fontSize={12} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                    {bookingOutcomeData.map((entry, index) => {
                      const colors = ["#F59E0B", "#2563EB", "#EF4444", "#8B5CF6"];
                      return (
                        <Cell key={entry.name} fill={colors[index % colors.length]} />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-800">
                Vehicle Availability
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Available and unavailable vehicles in your fleet
              </p>
            </div>

            <div className="h-80 rounded-2xl bg-slate-50 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={vehicleAvailabilityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {vehicleAvailabilityData.map((entry, index) => {
                      const colors = ["#10B981", "#94A3B8"];
                      return (
                        <Cell key={entry.name} fill={colors[index % colors.length]} />
                      );
                    })}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col items-start justify-between gap-3 border-b border-slate-200 px-6 py-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Recent Vehicles
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your latest vehicle listings
              </p>
            </div>

            <button
              onClick={() => nav("/owner/vehicles")}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              View All
              <ArrowRight size={15} />
            </button>
          </div>

          {recentVehicles.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No vehicles found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Vehicle
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Plate Number
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Daily Rate
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Availability
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {recentVehicles.map((vehicle) => (
                    <tr
                      key={vehicle.id}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        {vehicle.name || "Vehicle"}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {vehicle.plateNumber || "—"}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        {formatMoney(vehicle.dailyRate)}/day
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            String(vehicle.status || "").toLowerCase() ===
                            "available"
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {vehicle.status || "Unknown"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => nav(`/owner/vehicles/edit/${vehicle.id}`)}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          View
                        </button>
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
          ? "rounded-[24px] border border-white/10 bg-white/10 p-4 backdrop-blur-sm"
          : "rounded-[24px] border border-slate-200 bg-slate-50 p-4"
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

const ActionCard = ({ icon: Icon, title, detail, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:bg-white"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-white p-2 text-[#1E3A5F] shadow-sm">
          <Icon size={16} />
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-800">{title}</div>
          <div className="mt-1 text-xs text-slate-500">{detail}</div>
        </div>
      </div>
      <ArrowRight size={16} className="text-slate-400" />
    </button>
  );
};

const StatusPill = ({ value }) => {
  const status = String(value || "").toLowerCase();

  let classes =
    "inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ";

  if (status === "pending") classes += "bg-yellow-100 text-yellow-700";
  else if (status === "accepted") classes += "bg-green-100 text-green-700";
  else if (status === "completed") classes += "bg-blue-100 text-blue-700";
  else if (status === "rejected") classes += "bg-red-100 text-red-700";
  else if (status === "cancelled") classes += "bg-slate-100 text-slate-700";
  else classes += "bg-slate-100 text-slate-700";

  return <span className={classes}>{value || "Unknown"}</span>;
};

export default OwnerDashboard;
