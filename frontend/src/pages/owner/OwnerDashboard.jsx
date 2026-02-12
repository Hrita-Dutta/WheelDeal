import React from "react";

const OwnerDashboard = () => {
  const stats = [
    { label: "Total Vehicles", value: "12" },
    { label: "Active Bookings", value: "8" },
    { label: "Completed Trips", value: "145" },
    { label: "Total Earnings", value: "Rs. 4.8L" },
  ];

  const bookings = [
    {
      vehicle: "Toyota Fortuner",
      customer: "Suman Karki",
      dates: "Feb 10 - Feb 14",
      status: "Active",
    },
    {
      vehicle: "Hyundai Creta",
      customer: "Rita Gurung",
      dates: "Feb 2 - Feb 5",
      status: "Completed",
    },
  ];

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">
        Owner Dashboard
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
            <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800 mb-6">
          Recent Bookings
        </h2>

        <table className="w-full">
          <thead>
            <tr className="border-b text-left text-sm text-gray-600">
              <th className="pb-3">Vehicle</th>
              <th className="pb-3">Customer</th>
              <th className="pb-3">Dates</th>
              <th className="pb-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b, i) => (
              <tr key={i} className="border-b last:border-0">
                <td className="py-4 font-medium">{b.vehicle}</td>
                <td className="py-4">{b.customer}</td>
                <td className="py-4 text-sm text-gray-600">{b.dates}</td>
                <td className="py-4">
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerDashboard;
