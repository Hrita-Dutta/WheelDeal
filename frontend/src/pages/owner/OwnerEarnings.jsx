import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { BadgeDollarSign, CalendarClock, Wallet } from "lucide-react";
import {
  OwnerMetricCard,
  OwnerPanelShell,
  OwnerSurface,
} from "../../components/common/OwnerPanelShell";

const API_BASE = "http://localhost:8080/api";

const formatMoney = (value) => `NPR ${Number(value || 0).toLocaleString()}`;

const monthKey = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const OwnerEarnings = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [dashboard, setDashboard] = useState({
    stats: {
      totalRevenue: 0,
      completedTrips: 0,
      pendingBookings: 0,
    },
    recentBookings: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEarnings = async () => {
      if (!token) {
        setError("Token missing. Please login again.");
        setLoading(false);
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

        setDashboard(res.data || {});
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEarnings();
  }, [token]);

  const stats = dashboard.stats || {};
  const recentBookings = dashboard.recentBookings || [];

  const thisMonthRevenue = useMemo(() => {
    const nowKey = monthKey(new Date());

    return recentBookings
      .filter(
        (booking) =>
          String(booking.paymentStatus || "").toLowerCase() === "paid" &&
          monthKey(booking.paidAt || booking.createdAt) === nowKey,
      )
      .reduce((sum, booking) => sum + Number(booking.grandTotal || 0), 0);
  }, [recentBookings]);

  const pendingCashRevenue = useMemo(() => {
    return recentBookings
      .filter((booking) => {
        const paymentMethod = String(booking.paymentMethod || "").toLowerCase();
        const paymentStatus = String(booking.paymentStatus || "").toLowerCase();
        const status = String(booking.status || "").toLowerCase();

        return (
          paymentMethod === "cash" &&
          status === "accepted" &&
          paymentStatus !== "paid"
        );
      })
      .reduce((sum, booking) => sum + Number(booking.grandTotal || 0), 0);
  }, [recentBookings]);

  const statCards = [
    {
      label: "Total Earnings",
      value: formatMoney(stats.totalRevenue || 0),
      icon: BadgeDollarSign,
      tone: "text-green-600",
    },
    {
      label: "This Month",
      value: formatMoney(thisMonthRevenue),
      icon: Wallet,
      tone: "text-slate-800",
    },
    {
      label: "Pending Cash Collection",
      value: formatMoney(pendingCashRevenue),
      icon: CalendarClock,
      tone: "text-yellow-600",
    },
  ];

  if (loading) {
    return (
      <div className="flex-1 min-h-screen bg-[var(--wd-bg)] p-5 md:p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          Loading earnings...
        </div>
      </div>
    );
  }

  return (
    <OwnerPanelShell
      title="Earnings"
      description="Track owner revenue, paid bookings, and pending cash collection from one summary view."
      eyebrow="Owner Earnings"
      stats={[
        { label: "Total Earnings", value: formatMoney(stats.totalRevenue || 0) },
        { label: "This Month", value: formatMoney(thisMonthRevenue) },
        { label: "Pending Cash", value: formatMoney(pendingCashRevenue) },
      ]}
    >

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <OwnerMetricCard
              key={card.label}
              label={card.label}
              value={card.value}
              detail={
                card.label === "Total Earnings"
                  ? "Paid booking revenue collected so far."
                  : card.label === "This Month"
                    ? "Revenue from bookings paid this month."
                    : "Accepted cash bookings still waiting to be confirmed."
              }
            />
          );
        })}
      </div>

      <OwnerSurface
        title="Earnings Snapshot"
        description="A quick operational summary for cash flow and completed owner activity."
      >
        <div className="grid gap-4 p-6 md:grid-cols-3">
          <SnapshotCard
            icon={BadgeDollarSign}
            label="Completed Trips"
            value={stats.completedTrips || 0}
          />
          <SnapshotCard
            icon={CalendarClock}
            label="Pending Requests"
            value={stats.pendingBookings || 0}
          />
          <SnapshotCard
            icon={Wallet}
            label="Paid Bookings in Feed"
            value={
              recentBookings.filter(
                (booking) =>
                  String(booking.paymentStatus || "").toLowerCase() === "paid",
              ).length
            }
          />
        </div>
      </OwnerSurface>
    </OwnerPanelShell>
  );
};

const SnapshotCard = ({ icon: Icon, label, value }) => {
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

export default OwnerEarnings;
