import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  Cell,
} from "recharts";
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  Route,
  Wallet,
} from "lucide-react";

const API_BASE = "http://localhost:8080/api";

const prettyText = (value) => {
  const s = String(value || "").trim();
  if (!s) return "—";
  const normalized = s.replace(/_/g, " ").toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return "—";
  return `${new Date(startDate).toLocaleDateString()} - ${new Date(
    endDate,
  ).toLocaleDateString()}`;
};

const formatMoney = (value) => `NPR ${Number(value || 0).toLocaleString()}`;

const CustomerDashboard = () => {
  const nav = useNavigate();

  const tokenFromRedux = useSelector((state) => state.auth.token);
  const userFromRedux = useSelector((state) => state.auth.user);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        setPageError("");

        const res = await axios.get(`${API_BASE}/bookings/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setBookings(res.data.bookings || []);
      } catch (err) {
        setPageError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchBookings();
  }, [token]);

  const stats = useMemo(() => {
    const totalBookings = bookings.length;
    const completedTrips = bookings.filter(
      (b) => String(b.status).toLowerCase() === "completed",
    ).length;
    const pendingBookings = bookings.filter(
      (b) => String(b.status).toLowerCase() === "pending",
    ).length;
    const paidBookings = bookings.filter(
      (b) => String(b.paymentStatus).toLowerCase() === "paid",
    ).length;

    const totalSpent = bookings
      .filter((b) => String(b.paymentStatus).toLowerCase() === "paid")
      .reduce((sum, b) => sum + Number(b.grandTotal || 0), 0);

    return {
      totalBookings,
      completedTrips,
      pendingBookings,
      paidBookings,
      totalSpent,
    };
  }, [bookings]);

  const bookingStatusChartData = useMemo(() => {
    return [
      {
        name: "Pending",
        value: bookings.filter(
          (b) => String(b.status).toLowerCase() === "pending",
        ).length,
      },
      {
        name: "Completed",
        value: bookings.filter(
          (b) => String(b.status).toLowerCase() === "completed",
        ).length,
      },
      {
        name: "Cancelled",
        value: bookings.filter(
          (b) => String(b.status).toLowerCase() === "cancelled",
        ).length,
      },
      {
        name: "Rejected",
        value: bookings.filter(
          (b) => String(b.status).toLowerCase() === "rejected",
        ).length,
      },
    ];
  }, [bookings]);

  const spendingChartData = useMemo(() => {
    const monthlyMap = {};

    bookings
      .filter((b) => String(b.paymentStatus).toLowerCase() === "paid")
      .forEach((booking) => {
        const date = new Date(booking.paidAt || booking.createdAt);
        if (Number.isNaN(date.getTime())) return;

        const key = `${date.getFullYear()}-${date.getMonth()}`;
        const monthLabel = date.toLocaleString("default", { month: "short" });

        if (!monthlyMap[key]) {
          monthlyMap[key] = {
            month: monthLabel,
            amount: 0,
          };
        }

        monthlyMap[key].amount += Number(booking.grandTotal || 0);
      });

    return Object.entries(monthlyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, value]) => value);
  }, [bookings]);

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [bookings]);

  const nextTrip = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return [...bookings]
      .filter((booking) => {
        const start = new Date(booking.startDate);
        const status = String(booking.status || "").toLowerCase();

        return (
          !Number.isNaN(start.getTime()) &&
          start >= today &&
          ["pending", "accepted"].includes(status)
        );
      })
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];
  }, [bookings]);

  const paymentAlert = useMemo(() => {
    return bookings.find((booking) => {
      const status = String(booking.status || "").toLowerCase();
      const paymentStatus = String(booking.paymentStatus || "").toLowerCase();

      return (
        status === "accepted" &&
        ["unpaid", "initiated", "failed"].includes(paymentStatus)
      );
    });
  }, [bookings]);

  if (loading) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-rose-700">
          {pageError}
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
                Customer Dashboard
              </p>
              <h1 className="mt-3 text-3xl font-bold text-white">
                {`Welcome${userFromRedux?.firstName ? `, ${userFromRedux.firstName}` : ""}`}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
                Track your bookings, payments, and upcoming trips from one
                place.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => nav("/vehicles")}
                  className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100"
                >
                  Browse Vehicles
                </button>
                <button
                  type="button"
                  onClick={() => nav("/bookings")}
                  className="rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Open My Bookings
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <InfoCard
                hero
                label="Next Trip"
                value={
                  nextTrip
                    ? formatDateRange(nextTrip.startDate, nextTrip.endDate)
                    : "No upcoming booking"
                }
                detail={
                  nextTrip?.vehicle?.title ||
                  nextTrip?.vehicle?.brand ||
                  "Book a vehicle when you are ready"
                }
              />
              <InfoCard
                hero
                label="Payment Attention"
                value={
                  paymentAlert
                    ? `Booking #${paymentAlert.id}`
                    : "Nothing pending"
                }
                detail={
                  paymentAlert
                    ? `Status: ${prettyText(paymentAlert.paymentStatus)}`
                    : "All accepted bookings are up to date"
                }
              />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <StatCard
            label="Total Bookings"
            value={stats.totalBookings}
            icon={CalendarDays}
          />
          <StatCard
            label="Paid Bookings"
            value={stats.paidBookings}
            icon={CreditCard}
          />
          <StatCard
            label="Completed Trips"
            value={stats.completedTrips}
            icon={Route}
          />
          <StatCard
            label="Pending Requests"
            value={stats.pendingBookings}
            icon={CalendarDays}
          />
          <StatCard
            label="Total Spent"
            value={formatMoney(stats.totalSpent)}
            icon={Wallet}
          />
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-800">
                Booking Breakdown
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Pending, completed, cancelled, and rejected bookings
              </p>
            </div>

            <div className="h-80 rounded-2xl bg-slate-50 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bookingStatusChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />

                  <XAxis dataKey="name" fontSize={12} tickLine={false} />
                  <YAxis allowDecimals={false} fontSize={12} tickLine={false} />
                  <Tooltip />

                  <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                    {bookingStatusChartData.map((entry, index) => {
                      const colors = ["#F59E0B", "#10B981", "#EF4444", "#8B5CF6"];

                      return (
                        <Cell key={index} fill={colors[index % colors.length]} />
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
                Monthly Spending
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your paid booking amount grouped by payment month
              </p>
            </div>

            <div className="h-80 rounded-2xl bg-slate-50 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={spendingChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" fontSize={12} tickLine={false} />
                  <YAxis fontSize={12} tickLine={false} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#1E3A5F"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#FF6D3A" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col items-start justify-between gap-3 border-b border-slate-200 px-6 py-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Recent Bookings
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your latest booking activity
              </p>
            </div>

            <button
              onClick={() => nav("/bookings")}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              View All
              <ArrowRight size={15} />
            </button>
          </div>

          {recentBookings.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No bookings found yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-200">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Booking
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
                      Booking Status
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Payment Status
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {recentBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        #{booking.id}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-700">
                        {booking.vehicle?.title ||
                          `${booking.vehicle?.brand || ""} ${booking.vehicle?.model || ""}`.trim() ||
                          "Vehicle"}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatDateRange(booking.startDate, booking.endDate)}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        {formatMoney(booking.grandTotal)}
                      </td>

                      <td className="px-6 py-4">
                        <StatusPill type="booking" value={booking.status} />
                      </td>

                      <td className="px-6 py-4">
                        <StatusPill
                          type="payment"
                          value={booking.paymentStatus}
                        />
                      </td>

                      <td className="px-6 py-4">
                        <button
                          onClick={() => nav(`/bookings/${booking.id}`)}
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

const StatusPill = ({ type, value }) => {
  const v = String(value || "").toLowerCase();

  let classes =
    "px-3 py-1 rounded-full text-xs font-semibold inline-block capitalize ";

  if (type === "payment") {
    if (v === "paid") classes += "bg-green-100 text-green-700";
    else if (v === "initiated") classes += "bg-blue-100 text-blue-700";
    else if (v === "failed") classes += "bg-rose-100 text-rose-700";
    else classes += "bg-yellow-100 text-yellow-700";
  } else {
    if (v === "completed") classes += "bg-green-100 text-green-700";
    else if (v === "accepted") classes += "bg-blue-100 text-blue-700";
    else if (v === "pending") classes += "bg-yellow-100 text-yellow-700";
    else if (v === "cancelled" || v === "rejected") {
      classes += "bg-rose-100 text-rose-700";
    } else {
      classes += "bg-slate-100 text-slate-700";
    }
  }

  return <span className={classes}>{prettyText(v)}</span>;
};

export default CustomerDashboard;
