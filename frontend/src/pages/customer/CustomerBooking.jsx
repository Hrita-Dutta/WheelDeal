import React from "react";

const CustomerBookings = () => {
  const bookings = [
    {
      vehicle: "Toyota Hiace",
      dates: "Feb 10 - Feb 14",
      amount: "Rs. 18,000",
      status: "Upcoming",
    },
    {
      vehicle: "Royal Enfield",
      dates: "Jan 2 - Jan 3",
      amount: "Rs. 3,000",
      status: "Completed",
    },
  ];

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">My Bookings</h1>

      <div className="bg-white rounded-lg p-6 shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b text-left text-sm text-gray-600">
              <th className="pb-3">Vehicle</th>
              <th className="pb-3">Dates</th>
              <th className="pb-3">Amount</th>
              <th className="pb-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b, i) => (
              <tr key={i} className="border-b last:border-0">
                <td className="py-4 font-medium">{b.vehicle}</td>
                <td className="py-4">{b.dates}</td>
                <td className="py-4 text-green-600 font-semibold">
                  {b.amount}
                </td>
                <td className="py-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      b.status === "Upcoming"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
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

export default CustomerBookings;
