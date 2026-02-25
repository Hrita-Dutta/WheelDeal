import React, { useMemo } from "react";

const OwnerBookings = () => {
  const bookings = useMemo(
    () => [
      {
        id: "BK-001",
        customer: "Rahul Sharma",
        vehicle: "Toyota Fortuner",
        from: "2026-02-20",
        to: "2026-02-22",
        status: "Pending",
        total: "Rs. 24,000",
      },
      {
        id: "BK-002",
        customer: "Sita Rana",
        vehicle: "Royal Enfield",
        from: "2026-02-24",
        to: "2026-02-25",
        status: "Confirmed",
        total: "Rs. 1,500",
      },
    ],
    [],
  );

  const badge = (status) =>
    status === "Confirmed"
      ? "bg-green-100 text-green-700"
      : "bg-yellow-100 text-yellow-700";

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-800">Booking Requests</h1>
      <p className="text-sm text-gray-500 mt-1">
        Manage customer booking requests
      </p>

      <div className="bg-white rounded-lg shadow-sm mt-6 p-6 overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr className="border-b text-left text-sm text-gray-600">
              <th className="pb-3">Booking ID</th>
              <th className="pb-3">Customer</th>
              <th className="pb-3">Vehicle</th>
              <th className="pb-3">From</th>
              <th className="pb-3">To</th>
              <th className="pb-3">Status</th>
              <th className="pb-3">Total</th>
              <th className="pb-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-b last:border-0">
                <td className="py-4 font-medium">{b.id}</td>
                <td className="py-4">{b.customer}</td>
                <td className="py-4">{b.vehicle}</td>
                <td className="py-4">{b.from}</td>
                <td className="py-4">{b.to}</td>
                <td className="py-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${badge(
                      b.status,
                    )}`}
                  >
                    {b.status}
                  </span>
                </td>
                <td className="py-4 font-semibold text-green-600">{b.total}</td>
                <td className="py-4 flex gap-2">
                  <button className="text-sm text-green-600 font-semibold">
                    Approve
                  </button>
                  <button className="text-sm text-red-600 font-semibold">
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerBookings;
