import React, { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";

const Bookings = () => {
  // Later will replace this with redux auth state
  const isLoggedIn = false;

  const [activeTab, setActiveTab] = useState("All");

  const bookings = useMemo(
    () => [
      {
        id: "#BK-0001",
        number: 1,
        status: "confirmed",
        vehicle: "BMW X5",
        year: "2006",
        type: "SUV",
        city: "New York",
        from: "2025-06-13",
        to: "2025-06-14",
        location: "New York",
        bookedOn: "2025-06-10",
        totalPrice: "$440",
      },
      {
        id: "#BK-0002",
        number: 2,
        status: "pending",
        vehicle: "Toyota Corolla",
        year: "2021",
        type: "Sedan",
        city: "Chicago",
        from: "2025-06-12",
        to: "2025-06-12",
        location: "Chicago",
        bookedOn: "2025-06-10",
        totalPrice: "$130",
      },
    ],
    [],
  );

  const tabs = ["All", "Confirmed", "Pending"];

  const filtered =
    activeTab === "All"
      ? bookings
      : bookings.filter((b) => b.status === activeTab.toLowerCase());

  const statusBadge = (status) => {
    if (status === "confirmed") return "bg-emerald-100 text-emerald-700";
    if (status === "pending") return "bg-rose-100 text-rose-600";
    return "bg-slate-100 text-slate-700";
  };

  // ✅ If not logged in → show login message
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-300 mx-auto px-4 py-14">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
            <h1 className="text-3xl font-bold text-slate-900">My Bookings</h1>
            <p className="mt-2 text-sm text-slate-500">
              Please log in to view and manage your bookings.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <NavLink
                to="/login"
                className="px-6 py-3 rounded-xl bg-[#1E3A5F] text-white font-semibold hover:bg-slate-800 transition"
              >
                Log In
              </NavLink>
              <NavLink
                to="/register"
                className="px-6 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-100 transition"
              >
                Create Account
              </NavLink>
            </div>

            <div className="mt-6 text-xs text-slate-400">
              After logging in, you’ll see all your confirmed and pending
              bookings here.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ✅ Logged in → show your existing bookings UI
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-300 mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-slate-900">My Bookings</h1>
          <p className="mt-2 text-sm text-slate-500">
            View and manage your all car bookings
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-6 border-b border-slate-200 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-semibold transition ${
                activeTab === tab
                  ? "text-[#1E3A5F] border-b-2 border-[#1E3A5F]"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Booking Cards */}
        <div className="space-y-6">
          {filtered.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row gap-6 justify-between"
            >
              {/* LEFT SECTION */}
              <div className="flex gap-6">
                <div>
                  <div className="w-50 h-32 rounded-lg bg-slate-100 border border-slate-200 grid place-items-center text-slate-400 text-sm">
                    Image
                  </div>

                  <div className="mt-3">
                    <h3 className="text-base font-semibold text-slate-800">
                      {booking.vehicle}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {booking.year} • {booking.type} • {booking.city}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                      Booking #{booking.number}
                    </span>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${statusBadge(
                        booking.status,
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="mb-3">
                    <p className="text-xs font-semibold text-slate-500">
                      Rental Period
                    </p>
                    <p className="text-sm text-slate-700">
                      {booking.from} To {booking.to}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Pick-up Location
                    </p>
                    <p className="text-sm text-slate-700">{booking.location}</p>
                  </div>
                </div>
              </div>

              {/* RIGHT SECTION (unchanged) */}
              <div className="min-w-55 flex flex-col items-start md:items-end justify-between gap-4">
                <div className="text-right">
                  <p className="text-sm text-slate-500">Total Price</p>
                  <p className="text-2xl font-bold text-slate-800">
                    {booking.totalPrice}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Booked on {booking.bookedOn}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    className="px-4 py-2 text-sm font-semibold border border-slate-200 rounded-lg hover:bg-slate-100"
                  >
                    View Details
                  </button>

                  {booking.status === "pending" && (
                    <button
                      type="button"
                      className="px-4 py-2 text-sm font-semibold bg-rose-100 text-rose-600 rounded-lg hover:bg-rose-200"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            No bookings found.
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;
