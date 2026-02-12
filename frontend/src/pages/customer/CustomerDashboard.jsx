import React from "react";

const CustomerDashboard = () => {
  const stats = [
    { label: "Total Bookings", value: "18" },
    { label: "Upcoming Trips", value: "2" },
    { label: "Completed Trips", value: "14" },
    { label: "Saved Vehicles", value: "6" },
  ];

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">
        Customer Dashboard
      </h1>

      <div className="grid grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
            <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CustomerDashboard;
